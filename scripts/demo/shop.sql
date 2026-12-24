-- A made-up online shop with a real kind of bug, for the recorded Desktop session.
-- What happened: since release 4.18.0 (9 December, 14:05) the "paywise" webhook answers too slowly,
-- paywise sends the event again, and every repeat pays the same refund once more.
SELECT setseed(0.42);
CREATE TABLE customers (id bigint PRIMARY KEY, full_name text NOT NULL, email text NOT NULL, country text NOT NULL, created_at timestamptz NOT NULL);
CREATE TABLE products (id bigint PRIMARY KEY, name text NOT NULL, category text NOT NULL, price numeric(10,2) NOT NULL);
CREATE TABLE orders (id bigint PRIMARY KEY, customer_id bigint NOT NULL REFERENCES customers, status text NOT NULL, total numeric(12,2) NOT NULL, placed_at timestamptz NOT NULL);
CREATE TABLE order_items (order_id bigint NOT NULL REFERENCES orders, product_id bigint NOT NULL REFERENCES products, quantity int NOT NULL, unit_price numeric(10,2) NOT NULL, PRIMARY KEY (order_id, product_id));
CREATE TABLE payments (id bigint PRIMARY KEY, order_id bigint NOT NULL REFERENCES orders, provider text NOT NULL, amount numeric(12,2) NOT NULL, captured_at timestamptz NOT NULL);
CREATE TABLE returns (id bigint PRIMARY KEY, order_id bigint NOT NULL REFERENCES orders, reason text NOT NULL, received_at timestamptz NOT NULL);
CREATE TABLE refunds (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payment_id bigint NOT NULL REFERENCES payments, provider_ref text NOT NULL, amount numeric(12,2) NOT NULL, status text NOT NULL DEFAULT 'paid', created_at timestamptz NOT NULL);
CREATE TABLE webhook_events (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, provider text NOT NULL, event_type text NOT NULL, provider_ref text NOT NULL, attempt int NOT NULL, response_ms int NOT NULL, received_at timestamptz NOT NULL);
CREATE TABLE releases (version text PRIMARY KEY, notes text NOT NULL, deployed_at timestamptz NOT NULL);
COMMENT ON TABLE returns IS 'Parcels the warehouse received back';
COMMENT ON TABLE refunds IS 'Money sent back to customers, one row per payout';
COMMENT ON TABLE webhook_events IS 'Calls we receive from payment providers';

INSERT INTO customers SELECT i, (ARRAY['Maya','Jonas','Priya','Luca','Aiko','Omar','Nora','Theo'])[1+i%8]||' '||(ARRAY['Berg','Rao','Costa','Lind','Sato','Haddad','Novak'])[1+i%7], 'customer'||i||'@example.com', (ARRAY['DE','FR','NL','SE','IN','JP'])[1+i%6], timestamptz '2025-01-01+00' + random()*interval '680 days' FROM generate_series(1,40000) i;
INSERT INTO products SELECT i, (ARRAY['Trail','City','Alpine','Coast','Nordic'])[1+i%5]||' '||(ARRAY['jacket','backpack','boots','tent','lamp','bottle'])[1+i%6]||' '||i, (ARRAY['Clothing','Bags','Shoes','Camping'])[1+i%4], round((15+random()*240)::numeric,2) FROM generate_series(1,600) i;
INSERT INTO orders SELECT i, 1+floor(random()*40000)::int, 'completed', 0, timestamptz '2026-10-25+00' + (i/160000.0)*interval '60 days' FROM generate_series(1,160000) i;
INSERT INTO order_items SELECT o.id, 1+(o.id*7+g*131)%600, 1+floor(random()*2)::int, p.price FROM orders o CROSS JOIN generate_series(1,2) g JOIN products p ON p.id = 1+(o.id*7+g*131)%600;
UPDATE orders o SET total = s.t FROM (SELECT order_id, sum(quantity*unit_price) t FROM order_items GROUP BY 1) s WHERE s.order_id = o.id;
INSERT INTO payments SELECT id, id, (ARRAY['cardway','cardway','paywise','bankdirect'])[1+(id*31)%4], total, placed_at + interval '40 s' FROM orders;
INSERT INTO returns SELECT row_number() OVER (ORDER BY placed_at), id, (ARRAY['does not fit','changed mind','damaged','wrong item'])[1+id%4], placed_at + interval '5 days' + random()*interval '4 days' FROM orders WHERE random() < 0.045 AND placed_at < '2026-12-16+00';
INSERT INTO releases VALUES ('4.16.0','Faster product search','2026-11-11 10:20+00'),('4.17.0','New address form','2026-11-25 09:40+00'),('4.18.0','Refund webhook also sends the customer e-mail','2026-12-09 14:05+00'),('4.18.1','Fix typo in the footer','2026-12-15 08:30+00');
CREATE TEMP TABLE r AS SELECT r.id, p.id AS payment_id, p.provider, 'rf_'||substr(md5(r.id::text),1,12) AS ref, p.amount, r.received_at + interval '3 hours' + random()*interval '9 hours' AS at,
  CASE WHEN p.provider='paywise' AND r.received_at + interval '3 hours' > '2026-12-09 14:05+00' AND random() < 0.62 THEN 2+floor(random()*3)::int ELSE 1 END AS n
  FROM returns r JOIN payments p ON p.order_id = r.order_id;
UPDATE r SET n = 1 WHERE at < '2026-12-09 14:05+00';
CREATE TEMP TABLE e AS SELECT r.*, a AS attempt, r.at + (a-1)*interval '65 s' AS t FROM r, generate_series(1,r.n) a WHERE r.at < '2026-12-24+00';
INSERT INTO webhook_events (provider,event_type,provider_ref,attempt,response_ms,received_at) SELECT provider,'refund.succeeded',ref,attempt, CASE WHEN n>attempt THEN 10050+floor(random()*4000)::int WHEN provider='paywise' AND t>'2026-12-09 14:05+00' THEN 6200+floor(random()*3600)::int ELSE 120+floor(random()*260)::int END, t FROM e ORDER BY t;
INSERT INTO refunds (payment_id,provider_ref,amount,created_at) SELECT payment_id, ref, amount, t + interval '9 s' FROM e ORDER BY t;
CREATE INDEX ON payments (order_id); CREATE INDEX ON returns (order_id); CREATE INDEX ON refunds (created_at);
ANALYZE;
CREATE VIEW daily_refunds AS SELECT created_at::date AS day, count(*) AS refunds, sum(amount) AS amount FROM refunds GROUP BY 1;
-- The truth, to check the answer against.
SELECT count(*) AS extra_payouts, sum(amount) AS extra_amount, count(DISTINCT provider_ref) AS refunds_affected FROM (SELECT *, row_number() OVER (PARTITION BY provider_ref ORDER BY id) n FROM refunds) x WHERE n > 1;
