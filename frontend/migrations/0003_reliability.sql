-- FreshMart D1 Reliability Migration: checkout idempotency & query indexes

ALTER TABLE orders ADD COLUMN client_order_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_user_client_key
  ON orders (user_id, client_order_key)
  WHERE client_order_key IS NOT NULL AND client_order_key != '';

CREATE INDEX IF NOT EXISTS idx_products_name_lower ON products (LOWER(name));
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
