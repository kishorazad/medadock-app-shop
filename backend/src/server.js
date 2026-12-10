require('dotenv').config();
const express = require('express'), cors = require('cors'), helmet = require('helmet'), rateLimit = require('express-rate-limit'), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const db = require('./db'), { requireAuth } = require('./auth');
if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) { console.error('Set DATABASE_URL and JWT_SECRET in .env'); process.exit(1); }
const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : false }));

app.post('/api/payments/razorpay/webhook', express.raw({type:'application/json',limit:'1mb'}), async (req,res) => {
  const secret=process.env.RAZORPAY_WEBHOOK_SECRET;
  if(!secret) return res.status(503).send('Webhook is not configured');
  const supplied=String(req.headers['x-razorpay-signature']||'');
  const expected=require('crypto').createHmac('sha256',secret).update(req.body).digest('hex');
  const a=Buffer.from(supplied),b=Buffer.from(expected);
  if(a.length!==b.length || !require('crypto').timingSafeEqual(a,b)) return res.status(401).send('Invalid webhook signature');
  let event;
  try { event=JSON.parse(req.body.toString('utf8')); } catch { return res.status(400).send('Invalid JSON'); }
  try {
    const payment=event.payload?.payment?.entity;
    const providerOrderId=payment?.order_id || event.payload?.order?.entity?.id;
    if(!providerOrderId) return res.status(200).send('Ignored');
    const client=await db.pool.connect();
    try {
      await client.query('BEGIN');
      const attempt=await client.query('SELECT * FROM payment_attempts WHERE provider_order_id=$1 FOR UPDATE',[providerOrderId]);
      if(attempt.rowCount) {
        const row=attempt.rows[0];
        if(event.event==='payment.captured' || event.event==='order.paid') {
          const gatewayAmount=payment?.amount ?? event.payload?.order?.entity?.amount_paid;
          const gatewayCurrency=payment?.currency ?? event.payload?.order?.entity?.currency;
          if(Number(gatewayAmount)!==Number(row.amount_paise) || String(gatewayCurrency||'').toUpperCase()!==String(row.currency).trim().toUpperCase()) {
            await client.query("UPDATE payment_attempts SET raw_webhook=$1::jsonb,updated_at=now() WHERE id=$2",[JSON.stringify(event),row.id]);
            await client.query("UPDATE orders SET status='payment_review' WHERE id=$1 AND payment_status<>'paid'",[row.order_id]);
          } else if(row.status==='failed') {
            // A late capture after stock was released needs manual reconciliation/refund.
            await client.query(
              "UPDATE payment_attempts SET raw_webhook=$1::jsonb,updated_at=now() WHERE id=$2",
              [JSON.stringify(event),row.id]
            );
            await client.query("UPDATE orders SET status='payment_review' WHERE id=$1 AND payment_status<>'paid'",[row.order_id]);
          } else {
            await client.query(
              "UPDATE payment_attempts SET status='captured',provider_payment_id=COALESCE($1,provider_payment_id),raw_webhook=$2::jsonb,updated_at=now() WHERE id=$3",
              [payment?.id||null,JSON.stringify(event),row.id]
            );
            await client.query("UPDATE orders SET payment_status='paid',status='confirmed' WHERE id=$1",[row.order_id]);
          }
        } else if(event.event==='payment.failed') {
          const failed=await client.query(
            "UPDATE payment_attempts SET status='failed',provider_payment_id=COALESCE($1,provider_payment_id),raw_webhook=$2::jsonb,updated_at=now() WHERE id=$3 AND status NOT IN ('captured','failed') RETURNING order_id",
            [payment?.id||null,JSON.stringify(event),row.id]
          );
          if(failed.rowCount) {
            await client.query(
              "UPDATE products p SET stock=p.stock+oi.quantity FROM order_items oi WHERE oi.order_id=$1 AND oi.product_id=p.id",
              [failed.rows[0].order_id]
            );
            await client.query("UPDATE orders SET status='payment_failed' WHERE id=$1 AND payment_status<>'paid'",[failed.rows[0].order_id]);
          }
        }
      }
      await client.query('COMMIT');
    } catch(error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
    res.status(200).send('OK');
  } catch(error) {
    console.error('Razorpay webhook processing failed:',error.message);
    res.status(500).send('Webhook processing failed');
  }
});

app.use(express.json({ limit: '2mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/api/health', async (_req,res) => { try { const r=await db.query("SELECT to_regclass('public.users') AS users, to_regclass('public.categories') AS categories, to_regclass('public.products') AS products, to_regclass('public.addresses') AS addresses, to_regclass('public.carts') AS carts, to_regclass('public.cart_items') AS cart_items, to_regclass('public.orders') AS orders, to_regclass('public.order_items') AS order_items, to_regclass('public.prescriptions') AS prescriptions, to_regclass('public.pincode_directory') AS pincode_directory, to_regclass('public.payment_attempts') AS payment_attempts"); const tables=Object.fromEntries(Object.entries(r.rows[0]).map(([k,v])=>[k,!!v])); const schemaReady=Object.values(tables).every(Boolean); res.status(schemaReady?200:503).json({ok:schemaReady,service:'medadock-api',database:'connected',schema:schemaReady?'ready':'incomplete',tables}); } catch { res.status(503).json({ok:false,database:'unavailable'}); } });
app.post('/api/auth/register', async (req,res) => { try { const {fullName,phone,email,password}=req.body; if(!fullName||!phone||!password||password.length<8) return res.status(400).json({error:'fullName, phone and password (8+ characters) are required'}); const hash=await bcrypt.hash(password,12); const r=await db.query('INSERT INTO users(full_name,phone,email,password_hash) VALUES($1,$2,$3,$4) RETURNING id,full_name,phone,email',[fullName,phone,email||null,hash]); res.status(201).json({user:r.rows[0]}); } catch(e) { res.status(e.code==='23505'?409:500).json({error:e.code==='23505'?'Phone or email already registered':'Registration failed'}); } });
app.post('/api/auth/login', async (req,res) => { const {phone,password}=req.body; const r=await db.query('SELECT * FROM users WHERE phone=$1',[phone||'']); if(!r.rowCount||!(await bcrypt.compare(password||'',r.rows[0].password_hash))) return res.status(401).json({error:'Invalid credentials'}); const u=r.rows[0],token=jwt.sign({sub:u.id},process.env.JWT_SECRET,{expiresIn:'7d'}); res.json({token,user:{id:u.id,fullName:u.full_name,phone:u.phone,email:u.email}}); });
app.get('/api/categories', async (_req,res)=>{const r=await db.query('SELECT * FROM categories WHERE active=true ORDER BY name');res.json({items:r.rows});});
app.get('/api/products', async (req,res)=>{const q=(req.query.q||'').trim(),category=req.query.category||null;const r=await db.query("SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.active=true AND ($1='' OR p.name ILIKE '%'||$1||'%' OR COALESCE(p.brand,'') ILIKE '%'||$1||'%') AND ($2::uuid IS NULL OR p.category_id=$2) ORDER BY p.name LIMIT 100",[q,category]);res.json({items:r.rows});});
app.get('/api/products/:id',async(req,res)=>{const r=await db.query('SELECT * FROM products WHERE id=$1 AND active=true',[req.params.id]);if(!r.rowCount)return res.status(404).json({error:'Product not found'});res.json(r.rows[0]);});

// Legacy Android address compatibility. Availability remains false until a real
// pincode/serviceability integration confirms delivery for the address.
function legacyAddress(row) {
  return {
    _id: row.id, user_id: row.user_id, bill_to: row.recipient_name,
    mobile_no: row.phone, flat_building_no: row.line1, street_name: row.line2 || "",
    country: row.country || "", state: row.state, city: row.city,
    city_area: row.city_area || "", districtname: row.districtname || "",
    pincode: row.pincode, address_type: row.address_type || "Home",
    other_name: row.other_name || "", added_date: row.created_at || null,
    is_active: "1", is_available: row.is_available ? "1" : "0", is_default: row.is_default ? "1" : "0", is_delete: row.is_deleted ? "1" : "0"
  };
}
function legacyAddressEnvelope(rows, message="Address list") {
  return {status:"1",title:"Address",message,total_count:rows.length,items:rows.map(legacyAddress)};
}

app.get('/api/check-pincode/:pincode', async (req,res) => {
  const pincode=String(req.params.pincode||"").trim();
  if(!/^\d{6}$/.test(pincode)) return res.status(400).json({status:"0",title:"Pincode",message:"Enter a valid 6-digit pincode",data:null});
  try {
    const r=await db.query(
      `SELECT id,pincode,area,divisionname,regionnname,circlename,taluka,districtname,statename,
       is_active,is_deleted,created_at,updated_at
       FROM pincode_directory WHERE pincode=$1 AND is_active=true AND is_deleted=false LIMIT 1`,
      [pincode]
    );
    if(!r.rowCount) return res.status(404).json({status:"0",title:"Pincode",message:"Delivery availability for this pincode has not been confirmed",data:null});
    const p=r.rows[0];
    res.json({status:"1",title:"Pincode",message:"Pincode found",data:{
      id:p.id,area:p.area,pincode:p.pincode,divisionname:p.divisionname,regionnname:p.regionnname,
      circlename:p.circlename,taluka:p.taluka,districtname:p.districtname,statename:p.statename,
      added_date:p.created_at,is_active:"1",is_delete:"0",updated_at:p.updated_at,created_at:p.created_at
    }});
  } catch(error) {
    console.error('Pincode check failed:',error.message);
    res.status(500).json({status:"0",title:"Pincode",message:"Unable to check pincode",data:null});
  }
});

app.get('/api/address_user', requireAuth, async (req,res) => {
  try {
    const r=await db.query('SELECT * FROM addresses WHERE user_id=$1 AND is_deleted=false ORDER BY is_default DESC', [req.user.sub]);
    res.json(legacyAddressEnvelope(r.rows));
  } catch(error) {
    console.error('Legacy address list failed:',error.message);
    res.status(500).json({status:"0",title:"Address",message:"Unable to load addresses",items:[]});
  }
});
app.post('/api/address_user', requireAuth, async (req,res) => {
  const a=req.body||{};
  const required=[a.bill_to,a.mobile_no,a.flat_building_no,a.state,a.city,a.pincode];
  if(required.some(v=>!String(v||"").trim())) return res.status(400).json({status:"0",title:"Address",message:"Required address fields are missing"});
  try {
    const r=await db.query(
      `INSERT INTO addresses(user_id,recipient_name,phone,line1,line2,city,state,pincode,is_default,country,city_area,districtname,address_type,other_name,is_available)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,false,$9,$10,$11,$12,$13,
       EXISTS(SELECT 1 FROM pincode_directory WHERE pincode=$8 AND is_active=true AND is_deleted=false AND is_serviceable=true)) RETURNING *`,
      [req.user.sub,a.bill_to,a.mobile_no,a.flat_building_no,a.street_name||null,a.city,a.state,a.pincode,a.country||null,a.city_area||null,a.districtname||null,a.address_type||"Home",a.other_name||null]
    );
    res.status(201).json({status:"1",title:"Address",message:"Address saved",items:[legacyAddress(r.rows[0])]});
  } catch(error) {
    console.error('Legacy address create failed:',error.message);
    res.status(500).json({status:"0",title:"Address",message:"Unable to save address"});
  }
});
app.put('/api/address_user', requireAuth, async (req,res) => {
  const a=req.body||{};
  if(!a.id) return res.status(400).json({status:"0",title:"Address",message:"Address id is required"});
  const required=[a.bill_to,a.mobile_no,a.flat_building_no,a.state,a.city,a.pincode];
  if(required.some(v=>!String(v||"").trim())) return res.status(400).json({status:"0",title:"Address",message:"Required address fields are missing"});
  try {
    const r=await db.query(
      `UPDATE addresses SET recipient_name=$1,phone=$2,line1=$3,line2=$4,city=$5,state=$6,pincode=$7,
       country=$8,city_area=$9,districtname=$10,address_type=$11,other_name=$12,
       is_available=EXISTS(SELECT 1 FROM pincode_directory WHERE pincode=$7 AND is_active=true AND is_deleted=false AND is_serviceable=true)
       WHERE id=$13 AND user_id=$14 RETURNING *`,
      [a.bill_to,a.mobile_no,a.flat_building_no,a.street_name||null,a.city,a.state,a.pincode,a.country||null,a.city_area||null,a.districtname||null,a.address_type||"Home",a.other_name||null,a.id,req.user.sub]
    );
    if(!r.rowCount) return res.status(404).json({status:"0",title:"Address",message:"Address not found"});
    res.json({status:"1",title:"Address",message:"Address updated",items:[legacyAddress(r.rows[0])]});
  } catch(error) {
    console.error('Legacy address update failed:',error.message);
    res.status(500).json({status:"0",title:"Address",message:"Unable to update address"});
  }
});


app.post('/api/delete-address', requireAuth, async (req,res) => {
  const id=String((req.body||{}).id||"");
  if(!id) return res.status(400).json({status:"0",title:"Address",message:"Address id is required",items:[]});
  try {
    const r=await db.query('UPDATE addresses SET is_deleted=true,is_default=false WHERE id=$1 AND user_id=$2 AND is_deleted=false RETURNING id',[id,req.user.sub]);
    if(!r.rowCount) return res.status(404).json({status:"0",title:"Address",message:"Address not found",items:[]});
    const rows=await db.query('SELECT * FROM addresses WHERE user_id=$1 AND is_deleted=false ORDER BY is_default DESC',[req.user.sub]);
    res.json(legacyAddressEnvelope(rows.rows,"Address deleted"));
  } catch(error) {
    console.error('Legacy address delete failed:',error.message);
    res.status(500).json({status:"0",title:"Address",message:"Unable to delete address",items:[]});
  }
});
app.put('/api/default-address', requireAuth, async (req,res) => {
  const id=String((req.body||{}).id||"");
  if(!id) return res.status(400).json({status:"0",title:"Address",message:"Address id is required",items:[]});
  const client=await db.pool.connect();
  try {
    await client.query('BEGIN');
    const chosen=await client.query('SELECT id FROM addresses WHERE id=$1 AND user_id=$2 AND is_deleted=false FOR UPDATE',[id,req.user.sub]);
    if(!chosen.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({status:"0",title:"Address",message:"Address not found",items:[]}); }
    await client.query('UPDATE addresses SET is_default=(id=$1) WHERE user_id=$2 AND is_deleted=false',[id,req.user.sub]);
    const rows=await client.query('SELECT * FROM addresses WHERE user_id=$1 AND is_deleted=false ORDER BY is_default DESC',[req.user.sub]);
    await client.query('COMMIT');
    res.json(legacyAddressEnvelope(rows.rows,"Default address updated"));
  } catch(error) {
    await client.query('ROLLBACK');
    console.error('Legacy default address update failed:',error.message);
    res.status(500).json({status:"0",title:"Address",message:"Unable to update default address",items:[]});
  } finally { client.release(); }
});

app.get('/api/addresses',requireAuth,async(req,res)=>{const r=await db.query('SELECT * FROM addresses WHERE user_id=$1 ORDER BY is_default DESC',[req.user.sub]);res.json({items:r.rows});});
app.post('/api/addresses',requireAuth,async(req,res)=>{const a=req.body;const r=await db.query('INSERT INTO addresses(user_id,recipient_name,phone,line1,line2,city,state,pincode,is_default) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[req.user.sub,a.recipientName,a.phone,a.line1,a.line2||null,a.city,a.state,a.pincode,!!a.isDefault]);res.status(201).json(r.rows[0]);});

// Legacy Android cart compatibility. This route accepts only catalogue UUIDs that
// exist in this new database and recalculates every amount from server-side prices.
function legacyProduct(row, quantity) {
  return {
    id: row.id,
    product_id: row.id,
    slug: row.id,
    name_of_the_drug: row.name,
    mrp_of_the_drug: String(row.mrp),
    price_of_the_drug: String(row.selling_price),
    packaging_of_the_drug: "",
    images: row.image_url ? [row.image_url] : [],
    cart_item: quantity,
    qty: quantity,
    max_qty: Math.max(1, Number(row.stock) || 1),
    out_of_stock: Number(row.stock) > 0 ? "0" : "1",
    prescription_required: row.prescription_required ? "Prescription is Required" : "No",
    manufacture_data: row.brand ? [{ id: "", manufacture_name: row.brand, slug: "" }] : [],
    category: row.category_name ? [{ id: row.category_id, name: row.category_name, slug: "" }] : [],
    brands: [],
    other_packaging: [],
    quick_link: {},
    precaustion_warning: {}
  };
}
async function ensureLegacyCart(client, userId) {
  const result = await client.query(
    'INSERT INTO carts(user_id) VALUES($1) ON CONFLICT(user_id) DO UPDATE SET updated_at=now() RETURNING id',
    [userId]
  );
  return result.rows[0].id;
}
app.get('/api/cart-manage', requireAuth, async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const cartId = await ensureLegacyCart(client, req.user.sub);
    const result = await client.query(
      `SELECT p.*, c.name AS category_name, ci.quantity
       FROM cart_items ci JOIN products p ON p.id=ci.product_id
       LEFT JOIN categories c ON c.id=p.category_id
       WHERE ci.cart_id=$1 ORDER BY p.name`, [cartId]
    );
    const products = result.rows.map(row => legacyProduct(row, Number(row.quantity)));
    const totalItems = result.rows.reduce((sum, row) => sum + Number(row.quantity), 0);
    const totalAmount = result.rows.reduce((sum, row) => sum + Number(row.selling_price) * Number(row.quantity), 0);
    await client.query('COMMIT');
    res.json({
      status: "1", title: "Cart", message: "Cart details",
      items: { cart_items: products, total_items: totalItems, total_amount: totalAmount,
        delivery_charge: "0", additional_note: "", id: cartId, user_id: req.user.sub },
      cart_trending_products: [], cart_last_minute_buys: []
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Legacy cart read failed:', error.message);
    res.status(500).json({status:"0",title:"Cart",message:"Unable to load cart"});
  } finally { client.release(); }
});
app.post('/api/cart-manage', requireAuth, async (req, res) => {
  const client = await db.pool.connect();
  try {
    const raw = req.body.cart_items;
    const incoming = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(incoming)) return res.status(400).json({status:"0",message:"cart_items must be an array"});
    const normalized = new Map();
    for (const item of incoming) {
      const id = String(item.id || item.product_id || "");
      const quantity = Number(item.cart_item ?? item.cartItems ?? item.qty ?? 0);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
        return res.status(400).json({status:"0",message:"Cart contains an unsupported product identifier"});
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > 100)
        return res.status(400).json({status:"0",message:"Invalid product quantity"});
      if (quantity > 0) normalized.set(id, quantity);
    }
    await client.query('BEGIN');
    const cartId = await ensureLegacyCart(client, req.user.sub);
    const ids = [...normalized.keys()];
    const products = ids.length ? await client.query(
      'SELECT id, stock, active FROM products WHERE id = ANY($1::uuid[]) FOR UPDATE', [ids]
    ) : { rows: [] };
    if (products.rows.length !== ids.length || products.rows.some(p => !p.active || Number(p.stock) < normalized.get(p.id)))
      throw Object.assign(new Error("One or more products are unavailable or exceed stock"), {statusCode:409});
    await client.query('DELETE FROM cart_items WHERE cart_id=$1', [cartId]);
    for (const [productId, quantity] of normalized)
      await client.query('INSERT INTO cart_items(cart_id,product_id,quantity) VALUES($1,$2,$3)', [cartId,productId,quantity]);
    const result = await client.query(
      `SELECT p.*, c.name AS category_name, ci.quantity
       FROM cart_items ci JOIN products p ON p.id=ci.product_id
       LEFT JOIN categories c ON c.id=p.category_id
       WHERE ci.cart_id=$1 ORDER BY p.name`, [cartId]
    );
    const productsOut = result.rows.map(row => legacyProduct(row, Number(row.quantity)));
    const totalItems = result.rows.reduce((sum, row) => sum + Number(row.quantity), 0);
    const totalAmount = result.rows.reduce((sum, row) => sum + Number(row.selling_price) * Number(row.quantity), 0);
    await client.query('COMMIT');
    res.json({
      status:"1", title:"Cart", message:"Cart updated",
      items:{cart_items:productsOut,total_items:totalItems,total_amount:totalAmount,
        delivery_charge:"0",additional_note:"",id:cartId,user_id:req.user.sub},
      cart_trending_products:[],cart_last_minute_buys:[]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    const status = error.statusCode || (error instanceof SyntaxError ? 400 : 500);
    if (status === 500) console.error('Legacy cart update failed:', error.message);
    res.status(status).json({status:"0",title:"Cart",message:status===409?error.message:"Invalid cart request"});
  } finally { client.release(); }
});

app.get('/api/cart',requireAuth,async(req,res)=>{const c=await db.query('INSERT INTO carts(user_id) VALUES($1) ON CONFLICT(user_id) DO UPDATE SET updated_at=now() RETURNING id',[req.user.sub]);const r=await db.query('SELECT ci.id,ci.quantity,p.id AS product_id,p.name,p.selling_price,p.image_url FROM cart_items ci JOIN products p ON p.id=ci.product_id WHERE ci.cart_id=$1',[c.rows[0].id]);res.json({items:r.rows});});
app.post('/api/cart/items',requireAuth,async(req,res)=>{const {productId,quantity=1}=req.body;if(!Number.isInteger(quantity)||quantity<1)return res.status(400).json({error:'quantity must be a positive integer'});const c=await db.query('INSERT INTO carts(user_id) VALUES($1) ON CONFLICT(user_id) DO UPDATE SET updated_at=now() RETURNING id',[req.user.sub]);const r=await db.query('INSERT INTO cart_items(cart_id,product_id,quantity) VALUES($1,$2,$3) ON CONFLICT(cart_id,product_id) DO UPDATE SET quantity=cart_items.quantity+EXCLUDED.quantity RETURNING *',[c.rows[0].id,productId,quantity]);res.status(201).json(r.rows[0]);});
app.delete('/api/cart/items/:id',requireAuth,async(req,res)=>{await db.query('DELETE FROM cart_items ci USING carts c WHERE ci.cart_id=c.id AND c.user_id=$1 AND ci.id=$2',[req.user.sub,req.params.id]);res.json({ok:true});});

function parseLegacyJson(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { throw new Error("Invalid JSON field in checkout request"); }
}
function legacyOrderItem(row) {
  return {
    id: row.product_id, product_id: row.product_id, slug: row.product_id,
    name_of_the_drug: row.product_name, mrp_of_the_drug: String(row.mrp),
    price_of_the_drug: String(row.unit_price), cart_item: row.quantity, qty: row.quantity,
    total_price: String(row.line_total), totalPrice: String(row.line_total),
    images: [], packaging_of_the_drug: "", prescription_required: row.prescription_required ? "Prescription is Required" : "No"
  };
}
app.post('/api/sales_order', requireAuth, async (req,res) => {
  const body=req.body||{};
  const paymentMode=String(body.payment_mode||"").trim();
  const paymentDetail=parseLegacyJson(body.payment_detail,{});
  const paidId=String(body.is_paid||"") === "1" || Boolean(paymentDetail.razorpay_payment_id);
  if(paidId) return res.status(503).json({status:"0",title:"Payment verification unavailable",message:"Payment verification is not configured. No order was placed; please do not retry a payment until gateway verification is enabled."});
  const cod=/(^cod$|cash on delivery)/i.test(paymentMode);
  const razorpay=/razorpay/i.test(paymentMode);
  const razorpayReady=Boolean(process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET&&process.env.RAZORPAY_WEBHOOK_SECRET);
  if((cod && process.env.MEDADOCK_COD_ENABLED !== "true") || (razorpay && !razorpayReady) || (!cod && !razorpay))
    return res.status(503).json({status:"0",title:"Checkout unavailable",message:"This payment method is not configured for verified checkout. No order was placed."});
  const addressValue=parseLegacyJson(body.address,null);
  const addressId=addressValue && (addressValue._id || addressValue.id);
  const orderItems=parseLegacyJson(body.order_items,[]);
  const prescriptionItems=parseLegacyJson(body.prescription_required,[]);
  if(!addressId || !Array.isArray(orderItems) || !orderItems.length)
    return res.status(400).json({status:"0",title:"Checkout",message:"A saved delivery address and at least one product are required."});
  if(!Array.isArray(prescriptionItems))
    return res.status(400).json({status:"0",title:"Checkout",message:"Invalid prescription information."});
  const client=await db.pool.connect();
  try {
    await client.query('BEGIN');
    const address=await client.query(
      'SELECT * FROM addresses WHERE id=$1 AND user_id=$2 AND is_deleted=false AND is_available=true FOR UPDATE',
      [addressId,req.user.sub]
    );
    if(!address.rowCount) throw Object.assign(new Error("The selected address is not confirmed serviceable. Check its pincode before checkout."),{statusCode:409});
    const normalized=new Map();
    for(const item of orderItems) {
      const productId=String(item.id||item.product_id||"");
      const quantity=Number(item.selQty??item.cart_item??item.qty??0);
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId) || !Number.isInteger(quantity) || quantity<1 || quantity>100)
        throw Object.assign(new Error("One or more order items are invalid."),{statusCode:400});
      normalized.set(productId,(normalized.get(productId)||0)+quantity);
    }
    const ids=[...normalized.keys()];
    const found=await client.query(
      'SELECT p.*,c.name AS category_name FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=ANY($1::uuid[]) AND p.active=true FOR UPDATE OF p',
      [ids]
    );
    if(found.rows.length!==ids.length) throw Object.assign(new Error("One or more products are no longer available."),{statusCode:409});
    const productsById=new Map(found.rows.map(p=>[p.id,p]));
    let subtotal=0,totalQty=0,requiresPrescription=false;
    const lines=[];
    for(const [id,qty] of normalized) {
      const p=productsById.get(id);
      if(Number(p.stock)<qty) throw Object.assign(new Error("Insufficient stock for "+p.name),{statusCode:409});
      const price=Number(p.selling_price),mrp=Number(p.mrp);
      if(!Number.isFinite(price)||price<0||!Number.isFinite(mrp)||mrp<0)
        throw Object.assign(new Error("Invalid catalogue price. Contact support."),{statusCode:409});
      const lineTotal=Math.round(price*qty*100)/100;
      subtotal+=lineTotal; totalQty+=qty;
      if(p.prescription_required) requiresPrescription=true;
      lines.push({product:p,quantity:qty,price,mrp,lineTotal});
    }
    if(requiresPrescription && prescriptionItems.length===0)
      throw Object.assign(new Error("A prescription is required for one or more products."),{statusCode:400});
    const validPrescriptionUrls=[];
    for(const item of prescriptionItems) {
      const url=String(item.img||"");
      let parsed; try { parsed=new URL(url); } catch {}
      if(!parsed || parsed.protocol!=="https:" || !parsed.hostname)
        throw Object.assign(new Error("Prescription image must be a valid HTTPS URL."),{statusCode:400});
      validPrescriptionUrls.push({url,source:String(item.from||"uploaded"),prescriptionId:item.prescription_id||null});
    }
    const orderNo="MDK-"+Date.now().toString(36).toUpperCase()+"-"+require('crypto').randomBytes(3).toString('hex').toUpperCase();
    const order=await client.query(
      `INSERT INTO orders(user_id,address_id,status,payment_status,total,order_no,payment_mode,payable_price,total_items,additional_note,prescription_required,metadata)
       VALUES($1,$2,$10,'pending',$3,$4,$5,$3,$6,$7,$8,$9::jsonb) RETURNING *`,
      [req.user.sub,addressId,subtotal,orderNo,paymentMode,totalQty,String(body.additional_note||"").slice(0,1000),requiresPrescription,
       JSON.stringify({shipping_type:body.shipping_type||"",offer_code:body.offer_code||"",saving_total:body.saving_total||"",coupon_discount:body.coupon_discount||"",by_consultation:body.by_consultation||"No",is_prescription:requiresPrescription?"Yes":"No"}),razorpay?"payment_pending":"placed"]
    );
    const savedLines=[];
    for(const line of lines) {
      await client.query('INSERT INTO order_items(order_id,product_id,product_name,quantity,unit_price,mrp,line_total) VALUES($1,$2,$3,$4,$5,$6,$7)',
        [order.rows[0].id,line.product.id,line.product.name,line.quantity,line.price,line.mrp,line.lineTotal]);
      await client.query('UPDATE products SET stock=stock-$1 WHERE id=$2',[line.quantity,line.product.id]);
      savedLines.push({product_id:line.product.id,product_name:line.product.name,quantity:line.quantity,mrp:line.mrp,unit_price:line.price,line_total:line.lineTotal,prescription_required:line.product.prescription_required});
    }
    for(const item of validPrescriptionUrls) {
      await client.query('INSERT INTO order_prescriptions(order_id,user_id,image_url,source) VALUES($1,$2,$3,$4)',
        [order.rows[0].id,req.user.sub,item.url,item.source]);
    }
    await client.query('DELETE FROM cart_items ci USING carts c WHERE ci.cart_id=c.id AND c.user_id=$1',[req.user.sub]);
    const addressRow=address.rows[0];
    const legacyAddressObj=legacyAddress(addressRow);
    const responseOrder={
      id:order.rows[0].id,order_no:orderNo,user_id:req.user.sub,address:legacyAddressObj,
      status:[{status:"Order pending",date:new Date().toISOString()}],current_status:"Order pending",
      payment_mode:paymentMode,is_paid:"0",payment_detail:{},total_items:totalQty,total_amount:String(subtotal),
      payable_price:String(subtotal),delivery_charge:"0",additional_note:order.rows[0].additional_note,
      is_prescription:requiresPrescription?"Yes":"No",prescription_required:validPrescriptionUrls.map(x=>({img:x.url,from:x.source,images:"",prescription_id:x.prescriptionId})),
      order_items:savedLines.map(x=>({id:x.product_id,product_id:x.product_id,name_of_the_drug:x.product_name,price_of_the_drug:String(x.unit_price),mrp_of_the_drug:String(x.mrp),cart_item:x.quantity,qty:x.quantity,totalPrice:String(x.line_total)})),
      added_date:order.rows[0].created_at,created_at:order.rows[0].created_at,is_active:"1",is_delete:"0"
    };
    await client.query('COMMIT');
    res.status(201).json({status:"1",title:razorpay?"Payment pending":"Order placed",message:razorpay?"Order created. Complete payment using the secure payment-order endpoint.":"Your order has been placed with payment due on delivery.",data:responseOrder,items:responseOrder});
  } catch(error) {
    await client.query('ROLLBACK');
    const status=error.statusCode||500;
    if(status===500) console.error('Legacy order placement failed:',error.message);
    res.status(status).json({status:"0",title:"Checkout",message:status===500?"Unable to place order. Please try again later.":error.message});
  } finally { client.release(); }
});


function legacyOrderStatus(row) {
  return [{status:row.status==="placed"?"Order pending":row.status,date:row.created_at}];
}
async function fetchLegacyOrder(client, orderId, userId) {
  const head=await client.query(
    `SELECT o.*, a.id AS a_id,a.user_id AS a_user_id,a.recipient_name AS a_recipient_name,
      a.phone AS a_phone,a.line1 AS a_line1,a.line2 AS a_line2,a.city AS a_city,a.state AS a_state,
      a.pincode AS a_pincode,a.is_default AS a_is_default,a.country AS a_country,a.city_area AS a_city_area,
      a.districtname AS a_districtname,a.address_type AS a_address_type,a.other_name AS a_other_name,
      a.is_deleted AS a_is_deleted,a.is_available AS a_is_available
     FROM orders o LEFT JOIN addresses a ON a.id=o.address_id
     WHERE o.id=$1 AND o.user_id=$2`,[orderId,userId]
  );
  if(!head.rowCount) return null;
  const row=head.rows[0];
  const [items,rx]=await Promise.all([
    client.query('SELECT * FROM order_items WHERE order_id=$1 ORDER BY id',[orderId]),
    client.query('SELECT image_url,source,prescription_id FROM order_prescriptions WHERE order_id=$1 ORDER BY created_at',[orderId])
  ]);
  const address=row.a_id?legacyAddress({
    id:row.a_id,user_id:row.a_user_id,recipient_name:row.a_recipient_name,phone:row.a_phone,
    line1:row.a_line1,line2:row.a_line2,city:row.a_city,state:row.a_state,pincode:row.a_pincode,
    is_default:row.a_is_default,country:row.a_country,city_area:row.a_city_area,districtname:row.a_districtname,
    address_type:row.a_address_type,other_name:row.a_other_name,is_deleted:row.a_is_deleted,is_available:row.a_is_available
  }):null;
  return {
    id:row.id,order_no:row.order_no||row.id,user_id:row.user_id,address,
    status:legacyOrderStatus(row),current_status:row.status==="placed"?"Order pending":row.status,
    payment_mode:row.payment_mode||"",payment_detail:{},is_paid:row.payment_status==="paid"?"1":"0",
    total_items:row.total_items||items.rows.reduce((n,x)=>n+Number(x.quantity),0),
    total_amount:String(row.total),payable_price:String(row.payable_price??row.total),
    delivery_charge:"0",additional_note:row.additional_note||"",
    is_prescription:row.prescription_required?"Yes":"No",
    prescription_required:rx.rows.map(x=>({img:x.image_url,from:x.source||"uploaded",images:"",prescription_id:x.prescription_id||""})),
    order_items:items.rows.map(legacyOrderItem),added_date:row.created_at,created_at:row.created_at,
    is_active:"1",is_delete:"0"
  };
}
app.get('/api/get-user-sales-order', requireAuth, async (req,res) => {
  const limit=Math.min(100,Math.max(1,Number.parseInt(req.query.limit||"20",10)||20));
  const page=Math.max(0,Number.parseInt(req.query.page||"0",10)||0);
  const offset=page*limit, byStatus=String(req.query.by_status||"").trim();
  const client=await db.pool.connect();
  try {
    const result=await client.query(
      `SELECT o.id FROM orders o WHERE o.user_id=$1 AND ($2='' OR lower(o.status)=lower($2))
       ORDER BY o.created_at DESC LIMIT $3 OFFSET $4`,[req.user.sub,byStatus,limit,offset]
    );
    const count=await client.query(
      `SELECT COUNT(*)::int AS total FROM orders WHERE user_id=$1 AND ($2='' OR lower(status)=lower($2))`,
      [req.user.sub,byStatus]
    );
    const list=[];
    for(const item of result.rows) list.push(await fetchLegacyOrder(client,item.id,req.user.sub));
    res.json({status:"1",title:"My Orders",message:"Order list",total_count:count.rows[0].total,data:null,items:list});
  } catch(error) {
    console.error('Legacy order list failed:',error.message);
    res.status(500).json({status:"0",title:"My Orders",message:"Unable to load orders",items:[],total_count:0});
  } finally { client.release(); }
});
app.get('/api/sales_order/:id', requireAuth, async (req,res) => {
  const client=await db.pool.connect();
  try {
    const order=await fetchLegacyOrder(client,req.params.id,req.user.sub);
    if(!order) return res.status(404).json({status:"0",title:"Order",message:"Order not found",data:null,items:null});
    res.json({status:"1",title:"Order details",message:"Order details",data:order,items:order});
  } catch(error) {
    console.error('Legacy order detail failed:',error.message);
    res.status(500).json({status:"0",title:"Order",message:"Unable to load order",data:null,items:null});
  } finally { client.release(); }
});


app.post('/api/payments/razorpay/create-order', requireAuth, async (req,res) => {
  const keyId=process.env.RAZORPAY_KEY_ID, keySecret=process.env.RAZORPAY_KEY_SECRET;
  if(!keyId||!keySecret) return res.status(503).json({status:"0",message:"Razorpay is not configured"});
  const orderId=String((req.body||{}).order_id||"");
  if(!orderId) return res.status(400).json({status:"0",message:"order_id is required"});
  try {
    const r=await db.query("SELECT id,order_no,payable_price,total,payment_status,payment_mode,status FROM orders WHERE id=$1 AND user_id=$2",[orderId,req.user.sub]);
    if(!r.rowCount) return res.status(404).json({status:"0",message:"Order not found"});
    const order=r.rows[0];
    if(order.payment_status==='paid') return res.status(409).json({status:"0",message:"Order is already paid"});
    if(order.status!=='payment_pending') return res.status(409).json({status:"0",message:"This order is not eligible for a new payment attempt"});
    if(!/razorpay/i.test(String(order.payment_mode||""))) return res.status(409).json({status:"0",message:"This order was not created for online Razorpay payment"});
    const amountPaise=Math.round(Number(order.payable_price??order.total)*100);
    if(!Number.isSafeInteger(amountPaise)||amountPaise<100) return res.status(400).json({status:"0",message:"Order amount is invalid"});
    const prior=await db.query("SELECT provider_order_id,amount_paise,currency FROM payment_attempts WHERE order_id=$1 AND user_id=$2 AND status IN ('created','authorized') ORDER BY created_at DESC LIMIT 1",[orderId,req.user.sub]);
    if(prior.rowCount) return res.json({status:"1",message:"Payment order already created",key_id:keyId,order_id:prior.rows[0].provider_order_id,amount:prior.rows[0].amount_paise,currency:prior.rows[0].currency});
    const response=await fetch('https://api.razorpay.com/v1/orders',{
      method:'POST',
      headers:{'Authorization':'Basic '+Buffer.from(keyId+':'+keySecret).toString('base64'),'Content-Type':'application/json'},
      body:JSON.stringify({amount:amountPaise,currency:'INR',receipt:String(order.order_no||order.id).slice(0,40),notes:{internal_order_id:order.id,user_id:req.user.sub}})
    });
    const gateway=await response.json();
    if(!response.ok) {
      console.error('Razorpay order creation rejected:',gateway.error?.code||response.status);
      return res.status(502).json({status:"0",message:"Payment provider could not create an order"});
    }
    await db.query(
      "INSERT INTO payment_attempts(order_id,user_id,provider,provider_order_id,amount_paise,currency,status) VALUES($1,$2,'razorpay',$3,$4,'INR','created')",
      [order.id,req.user.sub,gateway.id,amountPaise]
    );
    res.status(201).json({status:"1",message:"Payment order created",key_id:keyId,order_id:gateway.id,amount:gateway.amount,currency:gateway.currency});
  } catch(error) {
    console.error('Razorpay order creation failed:',error.message);
    res.status(500).json({status:"0",message:"Unable to create payment order"});
  }
});
app.post('/api/payments/razorpay/verify', requireAuth, async (req,res) => {
  const secret=process.env.RAZORPAY_KEY_SECRET;
  if(!secret) return res.status(503).json({status:"0",message:"Razorpay is not configured"});
  const {razorpay_order_id:orderId,razorpay_payment_id:paymentId,razorpay_signature:signature}=req.body||{};
  if(!orderId||!paymentId||!signature) return res.status(400).json({status:"0",message:"Payment verification fields are required"});
  const expected=require('crypto').createHmac('sha256',secret).update(orderId+'|'+paymentId).digest('hex');
  const a=Buffer.from(String(signature)),b=Buffer.from(expected);
  if(a.length!==b.length || !require('crypto').timingSafeEqual(a,b)) return res.status(400).json({status:"0",message:"Payment signature is invalid"});
  const client=await db.pool.connect();
  try {
    await client.query('BEGIN');
    const attempt=await client.query("SELECT * FROM payment_attempts WHERE provider_order_id=$1 AND user_id=$2 FOR UPDATE",[orderId,req.user.sub]);
    if(!attempt.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({status:"0",message:"Payment attempt not found"}); }
    const row=attempt.rows[0];
    await client.query("UPDATE payment_attempts SET provider_payment_id=$1,signature_verified=true,status='authorized',updated_at=now() WHERE id=$2",[paymentId,row.id]);
    // Client signature proves checkout parameters, not capture. Webhook confirms paid.
    await client.query('COMMIT');
    res.json({status:"1",message:"Payment signature verified; awaiting gateway capture confirmation",payment_status:"pending"});
  } catch(error) {
    await client.query('ROLLBACK');
    console.error('Razorpay signature verification failed:',error.message);
    res.status(500).json({status:"0",message:"Unable to verify payment"});
  } finally { client.release(); }
});

app.get('/api/orders',requireAuth,async(req,res)=>{const r=await db.query('SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC',[req.user.sub]);res.json({items:r.rows});});
app.post('/api/prescriptions',requireAuth,async(req,res)=>{const {fileUrl}=req.body;let validHttps=false;try{validHttps=new URL(fileUrl).protocol==='https:';}catch{}if(!validHttps)return res.status(400).json({error:'fileUrl must be an HTTPS URL'});const r=await db.query('INSERT INTO prescriptions(user_id,file_url) VALUES($1,$2) RETURNING *',[req.user.sub,fileUrl]);res.status(201).json(r.rows[0]);});
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:'Internal server error'});});
async function boot() {
  if (process.env.RUN_DB_MIGRATIONS === 'true') {
    const fs = require('fs');
    const path = require('path');
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
      await client.query(schema);
      await client.query('COMMIT');
      console.log('Medadock database schema applied successfully');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Database migration failed:', error.message);
      process.exitCode = 1;
      return;
    } finally {
      client.release();
    }
  }
  if (process.env.RUN_SAMPLE_SEED === 'true') {
    const fs = require('fs');
    const path = require('path');
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const seed = fs.readFileSync(path.join(__dirname, '..', 'seed-sample-data.sql'), 'utf8');
      await client.query(seed);
      await client.query('COMMIT');
      console.log('Medadock sample catalogue seeded successfully');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Sample catalogue seed failed:', error.message);
      process.exitCode = 1;
      return;
    } finally {
      client.release();
    }
  }
  const port=Number(process.env.PORT||4000);
  app.listen(port,()=>console.log('Medadock API listening on port '+port));
}
boot().catch(error => { console.error('API startup failed:', error.message); process.exit(1); });
