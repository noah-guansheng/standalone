SELECT amount, currency_code, raw_amount, title FROM price LIMIT 6;
SELECT pp.currency_code, pp.decimal_digits FROM price_preference pp;
SELECT COUNT(*) AS price_rows FROM price;
SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name LIKE '%region%' ORDER BY table_name;
