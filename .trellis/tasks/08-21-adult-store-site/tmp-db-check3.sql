SELECT conname, confrelid::regclass AS ref_table, confdeltype
FROM pg_constraint
WHERE conrelid = 'reservation_item'::regclass AND contype = 'f';
SELECT conname, confrelid::regclass AS ref_table, confdeltype
FROM pg_constraint
WHERE conrelid = 'inventory_level'::regclass AND contype = 'f';
SELECT ri.id AS reservation_id, ri."line_item_id", ri.inventory_item_id, ri.quantity
FROM reservation_item ri LIMIT 12;
SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND (table_name LIKE '%migration%' OR table_name LIKE '%price%' OR table_name LIKE '%link%') ORDER BY table_name;
