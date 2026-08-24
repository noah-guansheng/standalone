select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'inventory_level'::regclass;
