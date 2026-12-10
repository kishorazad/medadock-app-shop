# Razorpay Android patch — implementation notes

This patch targets the JADX export of the original Medadock APK. It is deliberately limited to the payment API flow. Keep all existing layouts, text, colors, navigation, and payment gateway selection UI.

## Confirmed original source facts

- Activity: `app/src/main/java/com/medadock/app/view/OrderPaymentSelectionActivity.java`
- Retrofit interface: `app/src/main/java/com/medadock/app/controller/api/ApiService.java`
- Existing order model: `MakeOrderResponse` maps JSON `data` to `getOrderDataItems()`; its `MakeOrderItems` exposes `getId()`.
- Existing Activity implements `PaymentResultListener`, whose callback only returns a payment ID. It currently calls `callPlaceOrderAPI(paymentId)` after SDK success. That is unsafe and must be removed.
- The original `callPlaceOrderAPI("")` path creates an order without marking it paid; retain that as the first checkout step.
- The server returns the new internal order UUID in `data.id`, and Razorpay create-order returns root-level `key_id`, `order_id`, `amount` (paise), and `currency`.

## 1. Add Retrofit methods to ApiService

Add imports if missing (the interface already imports `JsonObject`, `POST`, `Body`, and `Call`):

```java
@POST("payments/razorpay/create-order")
Call<JsonObject> createRazorpayOrder(@Body JsonObject obj);

@POST("payments/razorpay/verify")
Call<JsonObject> verifyRazorpayPayment(@Body JsonObject obj);
```

The Retrofit base URL in the original app already ends in `/api/`; do not add another `api/` path segment.

## 2. Replace the SDK listener contract

Replace:

```java
import com.razorpay.PaymentResultListener;
// ...
implements PaymentResultListener
```

with:

```java
import com.razorpay.PaymentData;
import com.razorpay.PaymentResultWithDataListener;
// ...
implements PaymentResultWithDataListener
```

The APK's embedded SDK is 1.6.10. Its exact callbacks are:

```java
@Override
public void onPaymentSuccess(String paymentId, PaymentData paymentData) { ... }

@Override
public void onPaymentError(int errorCode, String response, PaymentData paymentData) { ... }
```

## 3. Create the provider order after the internal order

When the existing `makeOrderAPI` call succeeds, do not navigate to My Order Details for a Razorpay payment yet. For Razorpay only:

1. Read `response.body().getOrderDataItems().getId()` (the internal Medadock order UUID).
2. Call `createRazorpayOrder(new JsonObject() {{ addProperty("order_id", internalOrderId); }})`.
3. Check HTTP success and response `status == "1"`. Read the provider values from the JSON response. Validate non-empty `key_id`, `order_id`, `currency`, and positive `amount`.
4. Call `Checkout.setKeyID(keyId)` and open Checkout with the server values.

Example request body:

```json
{"order_id":"<internal Medadock order UUID>"}
```

The Checkout options must include:

```java
options.put("key", keyId);
options.put("order_id", razorpayOrderId);
options.put("amount", amountPaise);
options.put("currency", currency);
```

Retain the existing app name, description, image, prefill and theme options. Remove the old Android-side calculation of amount from rupees; the server's paise amount is authoritative. Never put the Razorpay key secret in the APK.

## 4. Verify the full callback; never place the order again

On SDK success, send the SDK-supplied values:

```java
JsonObject body = new JsonObject();
body.addProperty("razorpay_order_id", paymentData.getOrderId());
body.addProperty("razorpay_payment_id", paymentData.getPaymentId());
body.addProperty("razorpay_signature", paymentData.getSignature());
api.verifyRazorpayPayment(body).enqueue(...);
```

On a successful verify response, show a neutral “Payment received; confirming your order…” message and open the order detail screen using the **internal Medadock order UUID**. Do not call `callPlaceOrderAPI(paymentId)`, do not send `is_paid=1`, and do not display a final “Payment Successful” state at this point. The backend signature check is not capture confirmation; the signed Razorpay webhook marks the order paid. Refresh order details to show final status.

On verification HTTP/error response, keep the order pending and show a clear “Payment verification is pending; check My Orders before retrying” message. Do not create a second order automatically.

On `onPaymentError(int, String, PaymentData)`, retain the existing failure UI. The user can return to the pending order; avoid silently creating another order.

## 5. Important response and state rules

- `POST sales_order` returns `data.id` as the internal order ID and status `payment_pending`.
- `POST payments/razorpay/create-order` returns `key_id`, provider `order_id`, `amount` in paise, and `currency`.
- `POST payments/razorpay/verify` returns a pending payment status after signature verification. This is expected; the webhook later confirms capture.
- The order detail API is `GET sales_order/{internalOrderId}`.
- The backend refuses a client-supplied paid flag or payment ID as proof of payment.

## 6. Build and release blockers

The exported `app/build.gradle` has an empty dependencies block (`// TODO: dependencies`). JADX's source export is not the original Gradle project. The original dependency graph must be restored before a trustworthy build can run. Do not guess a complete dependency list or claim an APK is ready.

Do not enable live payments until the project builds and test-mode success, failure, cancellation, duplicate webhook, amount mismatch, and delayed capture are verified. Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` only in the private Render environment settings; never put secrets in Android or Git.
