-- ====================================================================
-- NEXLAPTECH — SUPABASE PRODUCTION MIGRATION FOR PRODUCTS
-- Target: Supabase PostgreSQL (Project ref: lqqapxtkjlmptxovqnoi)
-- Migration: 20261115_migrate_products_production.sql
-- Description:
--   1. Ensures public.products table exists with all required columns.
--   2. Non-destructively adds all missing columns without dropping data.
--   3. Sets up indexes for performant search, filtering, and sorting.
--   4. Configures Row Level Security (RLS) preserving out-of-stock visibility.
--   5. Connects to supabase_realtime publication for live synchronization.
--   6. Sets up nexbyte-assets storage bucket and public policies.
-- ====================================================================

-- 1. BASE PRODUCTS TABLE (Preserves existing IDs like "p1", "p-1791529538894", etc.)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  brand TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  original_price NUMERIC,
  discount NUMERIC DEFAULT 0,
  stock INT DEFAULT 10,
  cost_price NUMERIC,
  condition TEXT DEFAULT 'new',
  status TEXT DEFAULT 'show',
  featured BOOLEAN DEFAULT FALSE,
  latest BOOLEAN DEFAULT FALSE,
  image TEXT,
  images TEXT[],
  specs JSONB DEFAULT '{}'::jsonb,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  warranty TEXT DEFAULT '1 Year NexLapTech Warranty',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. NON-DESTRUCTIVE COLUMN EXPANSION (Ensures all fields exist if table was already present)
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS brand TEXT,
  ADD COLUMN IF NOT EXISTS model TEXT,
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS original_price NUMERIC,
  ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stock INT DEFAULT 10,
  ADD COLUMN IF NOT EXISTS cost_price NUMERIC,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INT DEFAULT 5,
  ADD COLUMN IF NOT EXISTS condition TEXT DEFAULT 'new',
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'show',
  ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS latest BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS image TEXT,
  ADD COLUMN IF NOT EXISTS images TEXT[],
  ADD COLUMN IF NOT EXISTS specs JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS warranty TEXT DEFAULT '1 Year NexLapTech Warranty',
  ADD COLUMN IF NOT EXISTS warranty_enabled BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS warranty_duration TEXT DEFAULT '1 Year',
  ADD COLUMN IF NOT EXISTS warranty_text TEXT DEFAULT '1 Year Brand Warranty',
  ADD COLUMN IF NOT EXISTS return_enabled BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS return_window_days INT DEFAULT 7,
  ADD COLUMN IF NOT EXISTS return_policy_text TEXT DEFAULT '7-Day Replacement Guarantee',
  ADD COLUMN IF NOT EXISTS delivery_enabled BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS delivery_estimate TEXT DEFAULT '3–5 business days',
  ADD COLUMN IF NOT EXISTS delivery_min_days INT DEFAULT 3,
  ADD COLUMN IF NOT EXISTS delivery_max_days INT DEFAULT 5,
  ADD COLUMN IF NOT EXISTS compatibility JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS seller_id TEXT,
  ADD COLUMN IF NOT EXISTS seller_name TEXT DEFAULT 'NexLapTech',
  ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS offers_enabled BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS active_offer_id TEXT,
  ADD COLUMN IF NOT EXISTS subcategory_id TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. SKU UNIQUE CONSTRAINT (Case-insensitive, ignores empty/null)
CREATE UNIQUE INDEX IF NOT EXISTS products_sku_normalized_unique
  ON public.products (UPPER(BTRIM(sku)))
  WHERE sku IS NOT NULL AND BTRIM(sku) <> '';

-- 4. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products (featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_latest ON public.products (latest) WHERE latest = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products (price);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products (created_at DESC);

-- 5. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 5.1 Public Read Policy:
-- Customers and visitors can browse all active ('show') products.
-- CRITICAL REQUIREMENT PRESERVED: Out-of-stock items (stock = 0) REMAIN VISIBLE
-- so customers can view product details, warranty, specs, and see the "Out of Stock" badge.
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products
  FOR SELECT
  USING (
    status = 'show' 
    OR status IS NULL
  );

-- 5.2 Admin and Reseller Full Access Policy:
-- Authorized administrators and resellers can create, update, and manage products.
DROP POLICY IF EXISTS "Admins and resellers full access to products" ON public.products;
CREATE POLICY "Admins and resellers full access to products"
  ON public.products
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'reseller')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'reseller')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'reseller')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'reseller')
    )
  );

-- 6. REALTIME SYNCHRONIZATION
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  END IF;
END $$;

-- 7. SUPABASE STORAGE BUCKET CONFIGURATION FOR PRODUCT ASSETS
-- Configures the public nexbyte-assets bucket for product images and uploads.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'nexbyte-assets',
  'nexbyte-assets',
  TRUE,
  5242880, -- 5 MB max
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 7.1 Storage RLS: Public Read Access
DROP POLICY IF EXISTS "Public read access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Public read access for nexbyte-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'nexbyte-assets');

-- 7.2 Storage RLS: Admin Upload & Modification Access
DROP POLICY IF EXISTS "Admin upload access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin upload access for nexbyte-assets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'nexbyte-assets');

DROP POLICY IF EXISTS "Admin modify access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin modify access for nexbyte-assets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'nexbyte-assets');

DROP POLICY IF EXISTS "Admin delete access for nexbyte-assets" ON storage.objects;
CREATE POLICY "Admin delete access for nexbyte-assets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'nexbyte-assets');

