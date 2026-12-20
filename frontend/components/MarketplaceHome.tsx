"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/landing/ScrollProgress";
import HeroSection from "@/components/landing/HeroSection";
import CategoryShowcase from "@/components/landing/CategoryShowcase";
import DesktopShowcase from "@/components/landing/DesktopShowcase";
import LaptopShowcase from "@/components/landing/LaptopShowcase";
import WorkstationShowcase from "@/components/landing/WorkstationShowcase";
import ComponentShowcase from "@/components/landing/ComponentShowcase";
import AccessoriesShowcase from "@/components/landing/AccessoriesShowcase";
import SecurityShowcase from "@/components/landing/SecurityShowcase";
import ServicesSection from "@/components/landing/ServicesSection";
import TrustSection from "@/components/landing/TrustSection";
import ProductCard from "@/components/landing/ProductCard";
import type { Product } from "@/lib/data";
import { getSafeImageSrc } from "@/lib/utils";

interface MarketplaceHomeProps {
  hasAdminSession?: boolean;
  hasResellerSession?: boolean;
  hasUserSession?: boolean;
  initialProducts?: Product[];
  initialSettings?: any;
}

export default function MarketplaceHome({
  hasAdminSession = false,
  hasResellerSession = false,
  hasUserSession = false,
  initialProducts = [],
  initialSettings = null,
}: MarketplaceHomeProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(!initialProducts || initialProducts.length === 0);
  const [storeSettings, setStoreSettings] = useState<any>(initialSettings);

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) return;
    let active = true;
    fetch("/api/public/products?sortBy=newest")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load products");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        const available = (data.products || []).filter(
          (product: Product) =>
            product.status !== "hide" && product.status !== "deleted" && product.status !== "pending"
        );
        setProducts(
          available.sort((left: Product, right: Product) => Number(right.featured) - Number(left.featured))
        );
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialProducts]);

  useEffect(() => {
    if (initialSettings) return;
    fetch("/api/public/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStoreSettings(data);
      })
      .catch(() => {});
  }, [initialSettings]);

  const activePortals = [
    hasUserSession && { label: "Customer account", href: "/customer" },
    hasResellerSession && { label: "Reseller portal", href: "/reseller" },
    hasAdminSession && { label: "Admin console", href: "/admin" },
  ].filter(Boolean) as { label: string; href: string }[];

  const isHeroEnabled = storeSettings?.storefront?.sections?.hero?.enabled !== false;
  const isCategoriesEnabled = storeSettings?.storefront?.sections?.categories?.enabled !== false;
  const isFeaturedEnabled = storeSettings?.storefront?.sections?.featured?.enabled !== false;
  const isTrustBadgesEnabled = storeSettings?.storefront?.sections?.trustBadges?.enabled !== false;
  const isPromoBannersEnabled = storeSettings?.storefront?.sections?.promoBanners?.enabled !== false;
  const promoBanners = storeSettings?.storefront?.promoBanners || [];

  const featuredMaxCount = storeSettings?.storefront?.featuredProducts?.maxCount || 8;
  const featuredTitle = storeSettings?.storefront?.featuredProducts?.title || "Featured Hardware";
  const featuredSubtitle = storeSettings?.storefront?.featuredProducts?.subtitle || "Curated From Live Inventory";
  const featuredProducts = products.slice(0, featuredMaxCount);

  return (
    <div className="min-h-screen bg-white dark:bg-[#070B1A] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <ScrollProgress />
      <Navbar />

      <main className="overflow-x-hidden w-full max-w-full">
        {isHeroEnabled && (
          <HeroSection featuredProduct={products[0]} activePortals={activePortals} />
        )}

        {isCategoriesEnabled && <CategoryShowcase />}

        {/* Optional CMS Promo Banners */}
        {isPromoBannersEnabled && promoBanners.length > 0 && (
          <section className="bg-[#F8FAFC] py-12 dark:bg-[#090F24]">
            <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8">
              {promoBanners.map((banner: any) => (
                <Link
                  key={banner.id}
                  href={banner.linkUrl || "/products"}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-r from-[#EFF6FF] via-white to-[#EEF2FF] p-6 transition-all hover:-translate-y-0.5 hover:border-[#1E5BFF]/40 dark:border-white/10 dark:from-slate-900 dark:via-[#0D1633] dark:to-slate-900"
                >
                  <div className="relative z-10 max-w-[72%] space-y-2">
                    <span className="inline-block rounded-full bg-[#1E5BFF] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {banner.badge || "FEATURED"}
                    </span>
                    <h3 className="text-base font-extrabold text-[#0B1F4D] transition-colors group-hover:text-[#1E5BFF] dark:text-white">
                      {banner.title}
                    </h3>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {banner.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#1E5BFF] dark:text-sky-400">
                      Explore Now <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  {banner.imageUrl && (
                    <img
                      src={getSafeImageSrc(banner.imageUrl)}
                      alt={banner.title}
                      loading="lazy"
                      decoding="async"
                      width={128}
                      height={128}
                      className="absolute -bottom-4 -right-4 h-32 w-32 object-contain opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        <DesktopShowcase products={products} />
        <LaptopShowcase products={products} />
        <WorkstationShowcase products={products} />
        <ComponentShowcase products={products} />
        <AccessoriesShowcase products={products} />

        {/* Live Featured Catalog Grid */}
        {isFeaturedEnabled && (
          <section
            aria-labelledby="featured-products-title"
            className="bg-[#F8FAFC] py-24 dark:bg-[#090F24] sm:py-32"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
                    {featuredSubtitle}
                  </p>
                  <h2
                    id="featured-products-title"
                    className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-4xl"
                  >
                    {featuredTitle}
                  </h2>
                </div>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E5BFF] hover:underline dark:text-sky-400"
                >
                  View all products <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-80 skeleton rounded-2xl" />
                  ))}
                </div>
              ) : featuredProducts.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900">
                  <ShoppingBag className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Products are being prepared.
                  </p>
                  <Link
                    href="/products"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#1E5BFF] dark:text-sky-400"
                  >
                    Explore the catalog <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <SecurityShowcase products={products} />
        <ServicesSection />
        {isTrustBadgesEnabled && <TrustSection />}
      </main>

      <Footer />
    </div>
  );
}
