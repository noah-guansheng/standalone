SELECT 'reservation_items' AS t, COUNT(*) FROM reservation_item;
SELECT 'inventory_levels' AS t, COUNT(*) FROM inventory_level;
SELECT 'inventory_items' AS t, COUNT(*) FROM inventory_item;
SELECT 'migration_scripts' AS t, script_name FROM migration;
