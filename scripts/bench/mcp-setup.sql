-- A made-up database for bench-mcp.py: 502 tables in 11 schemas, one of them with 1M rows.
CREATE SCHEMA shop;
CREATE TABLE shop.customers (id bigint PRIMARY KEY, full_name text, email text, country text, created_at timestamptz);
CREATE TABLE shop.orders (id bigint PRIMARY KEY, customer_id bigint REFERENCES shop.customers, status text, total numeric(12,2), created_at timestamptz);
INSERT INTO shop.customers SELECT i, 'Customer '||i, 'c'||i||'@example.com', (ARRAY['DE','IN','US','FR'])[1+i%4], timestamptz '2026-01-01' + i*interval '1 min' FROM generate_series(1,50000) i;
INSERT INTO shop.orders SELECT i, 1+i%50000, (ARRAY['paid','open','void'])[1+i%3], (i%90000)/100.0, timestamptz '2026-01-01' + i*interval '20 s' FROM generate_series(1,1000000) i;
CREATE INDEX ON shop.orders (customer_id);
COMMENT ON TABLE shop.orders IS 'One row per order placed in the shop';
DO $$
BEGIN
  FOR s IN 1..10 LOOP
    EXECUTE format('CREATE SCHEMA area_%s', s);
    FOR t IN 1..50 LOOP
      EXECUTE format('CREATE TABLE area_%s.item_%s (id bigint PRIMARY KEY, parent_id bigint %s, name text, status text, amount numeric, note text, ref text, is_active boolean, created_at timestamptz, updated_at timestamptz)',
        s, t, CASE WHEN t > 1 THEN format('REFERENCES area_%s.item_%s', s, t-1) ELSE '' END);
      EXECUTE format('CREATE INDEX ON area_%s.item_%s (parent_id)', s, t);
    END LOOP;
  END LOOP;
END $$;
ANALYZE;
DROP ROLE IF EXISTS bench_reader;
CREATE ROLE bench_reader LOGIN PASSWORD 'bench';
GRANT pg_read_all_data TO bench_reader;
