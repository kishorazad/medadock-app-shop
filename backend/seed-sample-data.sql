-- DEMO DATA ONLY: illustrative catalogue entries and prices, not a live pharmacy inventory.
INSERT INTO categories(name)
SELECT v.name FROM (VALUES
 ('Pain Relief'),('Cold & Cough'),('Digestive Health'),('Vitamins & Supplements'),('First Aid')
) AS v(name)
WHERE NOT EXISTS (SELECT 1 FROM categories c WHERE lower(c.name)=lower(v.name));

INSERT INTO products(name, brand, description, composition, mrp, selling_price, stock, category_id, prescription_required, active)
SELECT v.name, 'Demo Generic', v.description, v.composition, v.mrp, v.selling_price, 25,
       c.id, false, true
FROM (VALUES
 ('Paracetamol 500 mg Tablets','Sample catalogue item for UI testing. Check the pack label and consult a pharmacist before use.','Paracetamol 500 mg',30.00,25.00,'Pain Relief'),
 ('Paracetamol 650 mg Tablets','Sample catalogue item for UI testing. Check the pack label and consult a pharmacist before use.','Paracetamol 650 mg',36.00,30.00,'Pain Relief'),
 ('Ibuprofen 200 mg Tablets','Sample catalogue item for UI testing. Use only after checking suitability with a pharmacist.','Ibuprofen 200 mg',28.00,24.00,'Pain Relief'),
 ('Cetirizine 10 mg Tablets','Sample catalogue item for UI testing. May cause drowsiness; check the label and ask a pharmacist.','Cetirizine 10 mg',22.00,18.00,'Cold & Cough'),
 ('ORS Sachet','Sample oral rehydration salts catalogue item. Prepare exactly as directed on the pack.','Oral Rehydration Salts',22.00,18.00,'Digestive Health'),
 ('Antacid Chewable Tablets','Sample catalogue item for UI testing. Follow pack directions and ask a pharmacist if symptoms persist.','Antacid combination',45.00,39.00,'Digestive Health'),
 ('Vitamin C 500 mg Tablets','Sample catalogue item for UI testing; not a substitute for a balanced diet.','Vitamin C 500 mg',90.00,75.00,'Vitamins & Supplements'),
 ('Multivitamin Tablets','Sample catalogue item for UI testing. Check ingredients and suitability before use.','Multivitamin blend',120.00,99.00,'Vitamins & Supplements'),
 ('Antiseptic Liquid 100 ml','Sample first-aid catalogue item. For external use only; follow the product label.','Antiseptic solution',65.00,55.00,'First Aid'),
 ('Adhesive Bandages Pack','Sample first-aid catalogue item for minor cuts and scrapes.','Adhesive bandages',35.00,29.00,'First Aid')
) AS v(name,description,composition,mrp,selling_price,category_name)
JOIN categories c ON lower(c.name)=lower(v.category_name)
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE lower(p.name)=lower(v.name));
