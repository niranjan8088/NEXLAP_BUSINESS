-- ====================================================================
-- NEXLAPTECH — CONSOLIDATED PRODUCTION SCHEMA (NOT YET EXECUTED)
-- Target: Supabase PostgreSQL 17 (Project ref: bemgfzjfobjshbtsjbtd)
-- Description:
--   Idempotent, RLS-hardened schema covering all core e-commerce entities:
--   users, customer_addresses, categories, products, product_images,
--   inventory, stock_movements, filter_definitions, offers,
--   product_protection_plans, orders, order_items, invoices,
--   store_settings, store_settings_versions, customer_preferences,
--   settings_audit_log, and storage bucket nexbyte-assets.
--
--   Security rules enforced:
--   - RLS enabled on every table in public schema.
--   - Admin authorization uses server-controlled app_metadata.role = 'admin'.
--   - Customers can ONLY read their own orders, addresses, invoices, preferences.
--   - Out-of-stock products remain publicly visible (status = 'show' OR status IS NULL).
--   - products.cost_price is revoked from anon/authenticated column-level SELECT.
--   - No existing tables or rows are dropped.
-- ====================================================================

-- 1. USERS / PROFILES & ROLES
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'reseller', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own profile" ON public.users;
CREATE POLICY "Users read own profile"
  ON public.users FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Users update own profile" ON public.users;
CREATE POLICY "Users update own profile"
  ON public.users FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (
    id = (SELECT auth.uid())
    AND role = (SELECT u.role FROM public.users u WHERE u.id = (SELECT auth.uid()))
  );

-- 2. CUSTOMER ADDRESSES
CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Karnataka',
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'IN',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_addresses_user ON public.customer_addresses(user_id);
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers manage own addresses" ON public.customer_addresses;
CREATE POLICY "Customers manage own addresses"
  ON public.customer_addresses FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  parent_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active categories" ON public.categories;
CREATE POLICY "Public read active categories"
  ON public.categories FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admin write categories" ON public.categories;
CREATE POLICY "Admin write categories"
  ON public.categories FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 4. PRODUCTS (cost_price protected via column-level GRANT)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  brand TEXT,
  model TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory_id TEXT,
  slug TEXT,
  price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  original_price NUMERIC(12, 2),
  discount NUMERIC(5, 2) DEFAULT 0,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 5,
  cost_price NUMERIC(12, 2),
  condition TEXT DEFAULT 'new',
  status TEXT DEFAULT 'show',
  approval_status TEXT DEFAULT 'approved',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  latest BOOLEAN NOT NULL DEFAULT FALSE,
  image TEXT,
  images TEXT[],
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  compatibility JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  short_description TEXT,
  warranty TEXT DEFAULT '1 Year NexLapTech Warranty',
  warranty_enabled BOOLEAN DEFAULT TRUE,
  warranty_duration TEXT DEFAULT '1 Year',
  warranty_text TEXT DEFAULT '1 Year Brand Warranty',
  return_enabled BOOLEAN DEFAULT TRUE,
  return_window_days INT DEFAULT 7,
  return_policy_text TEXT DEFAULT '7-Day Replacement Guarantee',
  delivery_enabled BOOLEAN DEFAULT FALSE,
  delivery_estimate TEXT DEFAULT '3-5 business days',
  delivery_min_days INT DEFAULT 3,
  delivery_max_days INT DEFAULT 5,
  seller_id TEXT,
  seller_name TEXT DEFAULT 'NexLapTech',
  offers_enabled BOOLEAN DEFAULT FALSE,
  active_offer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS products_sku_normalized_unique
  ON public.products (UPPER(BTRIM(sku)))
  WHERE sku IS NOT NULL AND BTRIM(sku) <> '';
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.products FROM anon, authenticated;
GRANT SELECT (
  id, sku, brand, model, title, category, subcategory_id, slug,
  price, original_price, discount, stock, low_stock_threshold,
  condition, status, approval_status, featured, latest,
  image, images, specs, variants, compatibility,
  description, short_description,
  warranty, warranty_enabled, warranty_duration, warranty_text,
  return_enabled, return_window_days, return_policy_text,
  delivery_enabled, delivery_estimate, delivery_min_days, delivery_max_days,
  seller_id, seller_name, offers_enabled, active_offer_id,
  created_at, updated_at
) ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (status = 'show' OR status IS NULL);

DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products"
  ON public.products FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 5. PRODUCT IMAGES (normalized metadata table)
CREATE TABLE IF NOT EXISTS public.product_images (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id, sort_order);
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read product images" ON public.product_images;
CREATE POLICY "Public read product images"
  ON public.product_images FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin manage product images" ON public.product_images;
CREATE POLICY "Admin manage product images"
  ON public.product_images FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 6. INVENTORY & STOCK MOVEMENTS
CREATE TABLE IF NOT EXISTS public.inventory (
  product_id TEXT PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  quantity_available INT NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
  quantity_reserved INT NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
  reorder_level INT NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
  warehouse_location TEXT DEFAULT 'Tumkur Hub 572102',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manage inventory" ON public.inventory;
CREATE POLICY "Admin manage inventory"
  ON public.inventory FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('restock', 'sale', 'return', 'adjustment', 'reservation', 'release')),
  quantity_delta INT NOT NULL,
  reference_type TEXT,
  reference_id TEXT,
  notes TEXT,
  performed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON public.stock_movements(product_id, created_at DESC);
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manage stock movements" ON public.stock_movements;
CREATE POLICY "Admin manage stock movements"
  ON public.stock_movements FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 7. FILTER DEFINITIONS
CREATE TABLE IF NOT EXISTS public.filter_definitions (
  id VARCHAR(64) PRIMARY KEY,
  category_id VARCHAR(64) NOT NULL DEFAULT 'all',
  name VARCHAR(128) NOT NULL,
  key VARCHAR(64) NOT NULL,
  type VARCHAR(32) NOT NULL DEFAULT 'multi-select',
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  min_value NUMERIC DEFAULT 0,
  max_value NUMERIC DEFAULT 1000000,
  unit VARCHAR(32) DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  is_searchable BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_filter_definitions_cat ON public.filter_definitions(category_id, sort_order);
ALTER TABLE public.filter_definitions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read enabled filters" ON public.filter_definitions;
CREATE POLICY "Public read enabled filters"
  ON public.filter_definitions FOR SELECT TO anon, authenticated
  USING (enabled = TRUE OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admin manage filters" ON public.filter_definitions;
CREATE POLICY "Admin manage filters"
  ON public.filter_definitions FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 8. OFFERS / COUPONS
CREATE TABLE IF NOT EXISTS public.offers (
  id TEXT PRIMARY KEY,
  offer_name TEXT NOT NULL,
  offer_code TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(12, 2) NOT NULL CHECK (discount_value > 0),
  eligible_products JSONB NOT NULL DEFAULT '["all"]'::jsonb,
  minimum_purchase NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (minimum_purchase >= 0),
  maximum_discount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (maximum_discount >= 0),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE NOT NULL,
  usage_limit INTEGER NOT NULL DEFAULT 100 CHECK (usage_limit > 0),
  per_customer_limit INTEGER NOT NULL DEFAULT 1 CHECK (per_customer_limit > 0),
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  used_by JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT offers_expiry_after_start CHECK (expiry_date >= start_date)
);

CREATE UNIQUE INDEX IF NOT EXISTS offers_code_normalized_unique
  ON public.offers (UPPER(BTRIM(offer_code)));
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manage offers" ON public.offers;
CREATE POLICY "Admin manage offers"
  ON public.offers FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 9. PROTECTION PLANS
CREATE TABLE IF NOT EXISTS public.product_protection_plans (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  duration TEXT NOT NULL DEFAULT 'Year',
  accent TEXT NOT NULL DEFAULT 'purple' CHECK (accent IN ('purple', 'blue')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_protection_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active protection plans" ON public.product_protection_plans;
CREATE POLICY "Public read active protection plans"
  ON public.product_protection_plans FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admin manage protection plans" ON public.product_protection_plans;
CREATE POLICY "Admin manage protection plans"
  ON public.product_protection_plans FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 10. ORDERS & ORDER ITEMS (strict owner-only read; server API writes via service_role)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  order_number TEXT,
  user_id TEXT,
  customer_name TEXT,
  email TEXT,
  phone TEXT,
  shipping_address JSONB NOT NULL DEFAULT '{}'::jsonb,
  delivery_option TEXT DEFAULT 'standard',
  payment_method TEXT DEFAULT 'COD',
  payment_status TEXT DEFAULT 'Pending (COD)',
  status TEXT DEFAULT 'Confirmed',
  order_timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  applied_offer_id TEXT,
  applied_offer_code TEXT,
  applied_offer_name TEXT,
  applied_offer_type TEXT,
  applied_offer_value NUMERIC(12, 2),
  applied_offer_discount NUMERIC(12, 2),
  applied_offer_subtotal_basis NUMERIC(12, 2),
  applied_offer_timestamp TIMESTAMPTZ,
  protection_plan JSONB,
  protection_plan_id TEXT,
  protection_plan_price NUMERIC(12, 2),
  gst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  gst_details JSONB,
  courier TEXT,
  tracking_carrier TEXT,
  tracking_number TEXT,
  tracking_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_id ON public.orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders(phone);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers read own orders" ON public.orders;
CREATE POLICY "Customers read own orders"
  ON public.orders FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())::text
    OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders"
  ON public.orders FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

CREATE TABLE IF NOT EXISTS public.order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  sku TEXT,
  title TEXT NOT NULL,
  variant_name TEXT,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 18,
  line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers read own order items" ON public.order_items;
CREATE POLICY "Customers read own order items"
  ON public.order_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          o.user_id = (SELECT auth.uid())::text
          OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
        )
    )
  );

-- 11. GST INVOICES
CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT UNIQUE NOT NULL,
  order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
  user_id TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  customer_gstin TEXT,
  billing_address JSONB NOT NULL DEFAULT '{}'::jsonb,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  igst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'Pending',
  payment_reference TEXT,
  payment_bank TEXT,
  bank_transfer_type TEXT,
  card_type TEXT,
  view_token TEXT UNIQUE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_order ON public.invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON public.invoices(user_id);
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers read own invoices" ON public.invoices;
CREATE POLICY "Customers read own invoices"
  ON public.invoices FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())::text
    OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admins manage invoices" ON public.invoices;
CREATE POLICY "Admins manage invoices"
  ON public.invoices FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 12. WEBSITE SETTINGS & AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY,
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.store_settings_versions (
  version INT PRIMARY KEY,
  settings JSONB NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_by JSONB,
  summary TEXT
);

CREATE TABLE IF NOT EXISTS public.customer_preferences (
  customer_id TEXT PRIMARY KEY,
  preferences JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.settings_audit_log (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  admin_email TEXT NOT NULL,
  admin_name TEXT,
  category TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  changed_fields JSONB
);

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read store settings" ON public.store_settings;
CREATE POLICY "Public read store settings"
  ON public.store_settings FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin manage store settings" ON public.store_settings;
CREATE POLICY "Admin manage store settings"
  ON public.store_settings FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admin manage store settings versions" ON public.store_settings_versions;
CREATE POLICY "Admin manage store settings versions"
  ON public.store_settings_versions FOR ALL TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Customers manage own preferences" ON public.customer_preferences;
CREATE POLICY "Customers manage own preferences"
  ON public.customer_preferences FOR ALL TO authenticated
  USING (
    customer_id = (SELECT auth.uid())::text
    OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  )
  WITH CHECK (
    customer_id = (SELECT auth.uid())::text
    OR (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admin read settings audit log" ON public.settings_audit_log;
CREATE POLICY "Admin read settings audit log"
  ON public.settings_audit_log FOR SELECT TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 13. REALTIME PUBLICATION
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  END IF;
END $$;

-- 14. STORAGE BUCKET: nexbyte-assets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'nexbyte-assets',
  'nexbyte-assets',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public read access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Public read access for nexbyte-assets"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'nexbyte-assets');

DROP POLICY IF EXISTS "Admin upload access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin upload access for nexbyte-assets"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admin modify access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin modify access for nexbyte-assets"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  )
  WITH CHECK (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admin delete access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin delete access for nexbyte-assets"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );
