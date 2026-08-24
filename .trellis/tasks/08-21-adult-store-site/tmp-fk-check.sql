SELECT conrelid::regclass AS referencing_table, conname
FROM pg_constraint
WHERE confrelid = 'product_variant'::regclass AND contype = 'f';
SELECT conrelid::regclass AS referencing_table, conname
FROM pg_constraint
WHERE confrelid = 'product'::regclass AND contype = 'f';
SELECT conrelid::regclass AS referencing_table, conname
FROM pg_constraint
WHERE confrelid = 'product_category'::regclass AND contype = 'f';
SELECT conrelid::regclass AS referencing_table, conname
FROM pg_constraint
WHERE confrelid = 'product_option'::regclass AND contype = 'f';
SELECT conrelid::regclass AS referencing_table, conname
FROM pg_constraint
WHERE confrelid = 'inventory_item'::regclass AND contype = 'f';
SELECT 'variant_order_lines' AS t, COUNT(*) FROM order_line_item WHERE variant_id IN (SELECT id FROM product_variant);
SELECT 'variant_cart_lines' AS t, COUNT(*) FROM cart_line_item WHERE variant_id IN (SELECT id FROM product_variant);
