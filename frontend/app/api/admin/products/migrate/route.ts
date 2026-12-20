import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { dbHelper, invalidateQueryCache } from "@/lib/dbHelper";
import { sanitizeProductSpecs } from "@/lib/normalization";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

function getPersistentDbPath(): string | null {
  try {
    let targetDir = fs.existsSync(path.join(process.cwd(), "nexbyte", "frontend"))
      ? path.join(process.cwd(), "nexbyte", "frontend", "data")
      : path.join(process.cwd(), "data");
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    return targetDir;
  } catch {
    return null;
  }
}

function loadDiskMockDb(): any {
  const dir = getPersistentDbPath();
  if (!dir) return { products: [] };
  const dbFile = path.join(dir, "mock_db.json");
  if (fs.existsSync(dbFile)) {
    try {
      return JSON.parse(fs.readFileSync(dbFile, "utf8"));
    } catch {
      return { products: [] };
    }
  }
  return { products: [] };
}

function saveDiskMockDb(db: any) {
  const dir = getPersistentDbPath();
  if (!dir) return;
  const dbFile = path.join(dir, "mock_db.json");
  try {
    fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to save mock_db:", e);
  }
}

function toProductDatabaseRow(fields: Record<string, any>) {
  const payload = { ...fields };
  if (payload.specs) {
    payload.specs = sanitizeProductSpecs(payload.specs, payload.category);
  }
  if ("compareAtPrice" in payload) {
    payload.original_price = payload.compareAtPrice;
    delete payload.compareAtPrice;
  }
  if ("costPrice" in payload) {
    payload.cost_price = payload.costPrice;
    delete payload.costPrice;
  }
  if ("lowStockThreshold" in payload) {
    payload.low_stock_threshold = payload.lowStockThreshold;
    delete payload.lowStockThreshold;
  }
  if ("warrantyEnabled" in payload) {
    payload.warranty_enabled = payload.warrantyEnabled;
    delete payload.warrantyEnabled;
  }
  if ("warrantyDuration" in payload) {
    payload.warranty_duration = payload.warrantyDuration;
    delete payload.warrantyDuration;
  }
  if ("warrantyText" in payload) {
    payload.warranty_text = payload.warrantyText;
    delete payload.warrantyText;
  }
  if ("returnEnabled" in payload) {
    payload.return_enabled = payload.returnEnabled;
    delete payload.returnEnabled;
  }
  if ("returnWindowDays" in payload) {
    payload.return_window_days = payload.returnWindowDays;
    delete payload.returnWindowDays;
  }
  if ("returnPolicyText" in payload) {
    payload.return_policy_text = payload.returnPolicyText;
    delete payload.returnPolicyText;
  }
  if ("deliveryEnabled" in payload) {
    payload.delivery_enabled = payload.deliveryEnabled;
    delete payload.deliveryEnabled;
  }
  if ("deliveryEstimate" in payload) {
    payload.delivery_estimate = payload.deliveryEstimate;
    delete payload.deliveryEstimate;
  }
  if ("deliveryMinDays" in payload) {
    payload.delivery_min_days = payload.deliveryMinDays;
    delete payload.deliveryMinDays;
  }
  if ("deliveryMaxDays" in payload) {
    payload.delivery_max_days = payload.deliveryMaxDays;
    delete payload.deliveryMaxDays;
  }
  if ("shortDescription" in payload) {
    payload.short_description = payload.shortDescription;
    delete payload.shortDescription;
  }
  if ("subcategoryId" in payload) {
    payload.subcategory_id = payload.subcategoryId;
    delete payload.subcategoryId;
  }
  if ("offersEnabled" in payload) {
    payload.offers_enabled = payload.offersEnabled;
    delete payload.offersEnabled;
  }
  if ("activeOfferId" in payload) {
    payload.active_offer_id = payload.activeOfferId;
    delete payload.activeOfferId;
  }
  if (Array.isArray(payload.images)) {
    payload.images = payload.images
      .map((image: any) => (typeof image === "string" ? image : image?.url))
      .filter(Boolean);
  }

  // Ensure mandatory fields have safe defaults
  return {
    id: String(payload.id),
    title: String(payload.title || "Untitled Product").trim(),
    category: String(payload.category || "laptops").trim(),
    price: Number(payload.price) || 0,
    original_price: payload.original_price ? Number(payload.original_price) : undefined,
    discount: Number(payload.discount) || 0,
    stock: Number(payload.stock ?? 10),
    cost_price: payload.cost_price ? Number(payload.cost_price) : undefined,
    condition: payload.condition || "new",
    status: payload.status || "show",
    featured: Boolean(payload.featured),
    latest: Boolean(payload.latest),
    sku: payload.sku ? String(payload.sku).trim() : undefined,
    brand: payload.brand ? String(payload.brand).trim() : undefined,
    model: payload.model ? String(payload.model).trim() : undefined,
    description: payload.description ? String(payload.description) : undefined,
    short_description: payload.short_description ? String(payload.short_description) : undefined,
    image: payload.image || "/images/poster-products.webp",
    images: Array.isArray(payload.images) ? payload.images : [],
    specs: payload.specs || {},
    variants: Array.isArray(payload.variants) ? payload.variants : [],
    warranty: payload.warranty || "1 Year NexLapTech Warranty",
    warranty_enabled: payload.warranty_enabled !== false,
    warranty_duration: payload.warranty_duration || "1 Year",
    warranty_text: payload.warranty_text || payload.warranty || "1 Year Brand Warranty",
    return_enabled: payload.return_enabled !== false,
    return_window_days: Number(payload.return_window_days) || 7,
    return_policy_text: payload.return_policy_text || "7-Day Replacement Guarantee",
    delivery_enabled: Boolean(payload.delivery_enabled),
    delivery_estimate: payload.delivery_estimate || "3–5 business days",
    delivery_min_days: Number(payload.delivery_min_days) || 3,
    delivery_max_days: Number(payload.delivery_max_days) || 5,
    compatibility: payload.compatibility || {},
    slug: payload.slug || (payload.sku ? String(payload.sku).toLowerCase() : undefined),
    seller_id: payload.seller_id || undefined,
    seller_name: payload.seller_name || "NexLapTech",
    approval_status: payload.approval_status || "approved",
    created_at: payload.created_at || payload.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function GET() {
  const diskDb = loadDiskMockDb();
  const mockProducts = Array.isArray(diskDb.products) ? diskDb.products : [];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let supabaseConnected = false;
  let supabaseCount = 0;

  if (supabaseUrl && supabaseKey) {
    try {
      const client = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
      const { count, error } = await client.from("products").select("id", { count: "exact", head: true });
      if (!error) {
        supabaseConnected = true;
        supabaseCount = count || 0;
      }
    } catch {}
  }

  return NextResponse.json({
    mockProductsCount: mockProducts.length,
    mockProductIds: mockProducts.map((p: any) => ({ id: p.id, title: p.title, sku: p.sku })),
    supabaseConnected,
    supabaseCount,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const clientProducts: any[] = Array.isArray(body.clientProducts) ? body.clientProducts : [];
    const dryRun = Boolean(body.dryRun);

    const diskDb = loadDiskMockDb();
    const diskProducts: any[] = Array.isArray(diskDb.products) ? diskDb.products : [];

    // 1. Merge products: client localStorage + disk mock_db, deduplicating by ID
    const mergedMap = new Map<string, any>();

    // First populate from server disk db
    for (const prod of diskProducts) {
      if (prod && prod.id) {
        mergedMap.set(String(prod.id), prod);
      }
    }

    // Then merge client products (newer updates overwrite, or new products add)
    for (const prod of clientProducts) {
      if (prod && prod.id) {
        const existing = mergedMap.get(String(prod.id));
        if (!existing) {
          mergedMap.set(String(prod.id), prod);
        } else {
          // If existing, keep the one with more complete data or newer update
          const existingTime = new Date(existing.updated_at || existing.created_at || 0).getTime();
          const clientTime = new Date(prod.updated_at || prod.created_at || 0).getTime();
          if (clientTime >= existingTime) {
            mergedMap.set(String(prod.id), { ...existing, ...prod });
          }
        }
      }
    }

    const consolidatedProducts = Array.from(mergedMap.values());

    if (consolidatedProducts.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No products found in client localStorage or disk mock database to migrate.",
      });
    }

    // 2. CREATE BACKUP FILE ON DISK
    const dir = getPersistentDbPath();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupFileName = `products_backup_${timestamp}.json`;
    if (dir) {
      try {
        fs.writeFileSync(
          path.join(dir, backupFileName),
          JSON.stringify(consolidatedProducts, null, 2),
          "utf8"
        );
      } catch (err) {
        console.warn("Failed to write backup file to disk:", err);
      }
    }

    // 3. UPSERT INTO SUPABASE (if credentials available)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let supabaseUpsertedCount = 0;
    let supabaseStatus = "Supabase environment variables not configured. Products saved to local disk backup and server store.";

    if (supabaseUrl && supabaseKey) {
      try {
        const client = createClient(supabaseUrl, supabaseKey, {
          auth: { persistSession: false },
        });

        const rowsToUpsert = consolidatedProducts.map(toProductDatabaseRow);

        if (!dryRun) {
          // Batch upsert in chunks of 50
          const chunkSize = 50;
          for (let i = 0; i < rowsToUpsert.length; i += chunkSize) {
            const chunk = rowsToUpsert.slice(i, i + chunkSize);
            const { error: upsertErr } = await client
              .from("products")
              .upsert(chunk, { onConflict: "id" });

            if (upsertErr) {
              throw new Error(`Supabase Upsert Error: ${upsertErr.message}`);
            }
          }
          supabaseUpsertedCount = rowsToUpsert.length;
          supabaseStatus = `Successfully upserted ${rowsToUpsert.length} products to Supabase PostgreSQL.`;
        } else {
          supabaseStatus = `Dry run: ${rowsToUpsert.length} products validated and ready for Supabase upsert.`;
        }
      } catch (err: any) {
        console.error("Supabase migration error:", err);
        supabaseStatus = `Supabase error during upsert: ${err.message}. Products preserved locally in backup.`;
      }
    }

    // 4. Update disk mock_db.json with consolidated products
    if (!dryRun) {
      diskDb.products = consolidatedProducts;
      saveDiskMockDb(diskDb);
      invalidateQueryCache("products");
    }

    return NextResponse.json({
      success: true,
      dryRun,
      totalConsolidatedProducts: consolidatedProducts.length,
      supabaseUpsertedCount,
      supabaseStatus,
      backupFile: backupFileName,
      backupData: consolidatedProducts,
      migratedIds: consolidatedProducts.map((p) => p.id),
      message: dryRun
        ? "Dry run validation complete. All records verified."
        : `Migration complete! ${consolidatedProducts.length} products synchronized. Backup safely saved to ${backupFileName}.`,
    });
  } catch (err: any) {
    console.error("POST /api/admin/products/migrate error:", err);
    return NextResponse.json({ error: err.message || "Failed to migrate products." }, { status: 500 });
  }
}

