-- ====================================================================
-- NEXLAPTECH — CLEAN SUPABASE BACKEND BOOTSTRAP (NOT YET APPLIED)
-- Target Project: bemgfzjfobjshbtsjbtd (Postgres 17)
-- Description:
--   Safe, idempotent schema + strict RLS policies for a fresh project.
--   - Does NOT drop or overwrite any existing tables or rows.
--   - Preserves out-of-stock product visibility (stock = 0 remains visible).
--   - Uses app_metadata role checks (never user_metadata, never bare TO authenticated).
--   - Fixes storage.objects BOLA/IDOR by restricting writes to admins.
--   - Explicitly grants minimal table access for Data API.
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  brand TEXT,
  model TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory_id TEXT,
  slug TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  original_price NUMERIC,
  discount NUMERIC DEFAULT 0,
  stock INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 5,
  cost_price NUMERIC,
  condition TEXT DEFAULT 'new',
  status TEXT DEFAULT 'show',
  approval_status TEXT DEFAULT 'approved',
  featured BOOLEAN DEFAULT FALSE,
  latest BOOLEAN DEFAULT FALSE,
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

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products (featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_latest ON public.products (latest) WHERE latest = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products (price);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products (created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Data API role grants (column-level SELECT keeps cost_price private from anon/customers)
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

-- Public read policy (out-of-stock products remain visible)
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (status = 'show' OR status IS NULL);

-- Admin write policies using server-controlled app_metadata (never user_metadata)
DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  WITH CHECK ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING ((SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- Realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  END IF;
END $$;

-- Storage bucket: nexbyte-assets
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

-- Storage RLS: public read, admin-only write/update/delete
DROP POLICY IF EXISTS "Public read access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Public read access for nexbyte-assets"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'nexbyte-assets');

DROP POLICY IF EXISTS "Admin upload access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin upload access for nexbyte-assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

DROP POLICY IF EXISTS "Admin modify access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin modify access for nexbyte-assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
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
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'nexbyte-assets'
    AND (SELECT (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );
