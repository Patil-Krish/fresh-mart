-- FreshMart D1 Schema (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  email_hash TEXT UNIQUE,
  password TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email_hash ON users (email_hash);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  old_price REAL,
  unit TEXT NOT NULL DEFAULT '/ kg',
  image TEXT NOT NULL,
  rating TEXT NOT NULL DEFAULT '4.7',
  offer TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 50,
  in_stock INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL DEFAULT 'Farm fresh high quality product delivered right to your doorstep.',
  origin TEXT NOT NULL DEFAULT 'Local Organic Farms',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category_price ON products (category, price);
CREATE INDEX IF NOT EXISTS idx_products_category_stock ON products (category, in_stock);
CREATE INDEX IF NOT EXISTS idx_products_stock_rating ON products (in_stock, rating);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL DEFAULT 'guest',
  user_email TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL DEFAULT 'Valued Customer',
  customer_phone TEXT NOT NULL DEFAULT '',
  delivery_address TEXT NOT NULL DEFAULT '',
  payment_method TEXT NOT NULL DEFAULT 'COD',
  items_json TEXT NOT NULL,
  total_amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'Confirmed',
  status_timestamps_json TEXT NOT NULL,
  estimated_delivery_minutes INTEGER NOT NULL DEFAULT 30,
  delivery_lat REAL NOT NULL DEFAULT 19.1176,
  delivery_lng REAL NOT NULL DEFAULT 72.9060,
  rider_lat REAL NOT NULL DEFAULT 19.1290,
  rider_lng REAL NOT NULL DEFAULT 72.8940,
  rider_telemetry_json TEXT,
  rider_id TEXT NOT NULL DEFAULT '',
  rider_email TEXT NOT NULL DEFAULT '',
  rider_name TEXT NOT NULL DEFAULT 'Rahul Verma',
  rider_phone TEXT NOT NULL DEFAULT '+91 98251 44320',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id_created ON orders (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_user_email_created ON orders (user_email, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'guest',
  user_email TEXT NOT NULL DEFAULT 'guest',
  action TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  ip_address TEXT NOT NULL DEFAULT 'unknown',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_created_at ON activity_logs (created_at);
CREATE INDEX IF NOT EXISTS idx_activity_action ON activity_logs (action);
CREATE INDEX IF NOT EXISTS idx_activity_user_email ON activity_logs (user_email);
