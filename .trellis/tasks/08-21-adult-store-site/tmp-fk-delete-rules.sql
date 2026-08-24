SELECT conname, confrelid::regclass AS ref_table, confdeltype
FROM pg_constraint
WHERE conname IN (
  'product_category_product_product_id_foreign',
  'product_category_product_product_category_id_foreign',
  'product_tags_product_id_foreign',
  'image_product_id_foreign',
  'product_product_option_product_id_foreign',
  'product_product_option_product_option_id_foreign'
);
