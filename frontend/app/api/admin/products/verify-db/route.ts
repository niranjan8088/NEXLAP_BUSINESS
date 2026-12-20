import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    return NextResponse.json({
      connected: false,
      configured: false,
      message: "NEXT_PUBLIC_SUPABASE_URL is not set in environment.",
    });
  }

  const effectiveKey = supabaseServiceKey || supabaseAnonKey;
  if (!effectiveKey) {
    return NextResponse.json({
      connected: false,
      configured: false,
      message: "Neither NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY nor SUPABASE_SERVICE_ROLE_KEY is set.",
    });
  }

  try {
    const client = createClient(supabaseUrl, effectiveKey, {
      auth: { persistSession: false },
    });

    // 1. Check if public.products table exists and is accessible
    const { data: sampleProducts, error: tableError, count } = await client
      .from("products")
      .select("id, title, sku, stock, status, created_at", { count: "exact" })
      .limit(5);

    let tableExists = true;
    let tableErrorMessage: string | null = null;

    if (tableError) {
      tableExists = false;
      tableErrorMessage = tableError.message;
    }

    // 2. Check storage bucket nexbyte-assets
    let bucketExists = false;
    let bucketErrorMessage: string | null = null;
    try {
      const { data: buckets, error: bError } = await client.storage.listBuckets();
      if (!bError && buckets) {
        bucketExists = buckets.some((b) => b.name === "nexbyte-assets" || b.id === "nexbyte-assets");
      } else if (bError) {
        bucketErrorMessage = bError.message;
      }
    } catch (e: any) {
      bucketErrorMessage = e.message;
    }

    return NextResponse.json({
      connected: true,
      configured: true,
      supabaseUrl,
      hasServiceRoleKey: Boolean(supabaseServiceKey),
      hasAnonKey: Boolean(supabaseAnonKey),
      tableExists,
      tableErrorMessage,
      productCountInDatabase: count ?? (sampleProducts?.length || 0),
      sampleProducts: sampleProducts || [],
      bucketExists,
      bucketErrorMessage,
    });
  } catch (err: any) {
    return NextResponse.json({
      connected: false,
      configured: true,
      error: err.message || "Failed to connect to Supabase.",
    }, { status: 500 });
  }
}

