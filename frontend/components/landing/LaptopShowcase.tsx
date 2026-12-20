"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, GitCompare, Laptop, Zap } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, isCompactViewport, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";

interface LaptopShowcaseProps {
  products?: Product[];
}

export default function LaptopShowcase({ products = [] }: LaptopShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [showCompare, setShowCompare] = useState(false);

  const laptopProducts = products
    .filter((p) =>
      ["business_laptops", "premium_used_laptops", "second_hand_laptops", "gaming_pcs"].includes(p.category)
    )
    .slice(0, 4);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const compact = isCompactViewport();

      gsap.fromTo(
        ".laptop-left",
        { autoAlpha: 0, x: compact ? 0 : -44, y: compact ? 24 : 0 },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          ease: ANIMATION_CONFIG.ease.expoOut,
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".laptop-split-grid",
            start: ANIMATION_CONFIG.scroll.start,
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".laptop-right",
        { autoAlpha: 0, x: compact ? 0 : 44, y: compact ? 24 : 0 },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          ease: ANIMATION_CONFIG.ease.expoOut,
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".laptop-split-grid",
            start: ANIMATION_CONFIG.scroll.start,
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="laptop-collection-heading"
      className="relative overflow-hidden bg-white py-24 dark:bg-[#070B1A] sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
              Portable Performance
            </p>
            <h2
              id="laptop-collection-heading"
              className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-5xl"
            >
              Business &amp; Gaming Laptops
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowCompare((prev) => !prev)}
            className="inline-flex h-11 items-center gap-2 self-start rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-bold text-[#0B1F4D] transition-colors hover:border-[#1E5BFF] hover:text-[#1E5BFF] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
          >
            <GitCompare className="h-4 w-4" />
            {showCompare ? "Hide Comparison" : "Compare Business vs Gaming"}
          </button>
        </div>

        {/* Split-Screen Showcase */}
        <div className="laptop-split-grid mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left: Business Laptops */}
          <div className="laptop-left group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF] p-8 dark:border-white/10 dark:from-slate-900/90 dark:to-slate-950">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg bg-[#EAF0FF] px-3 py-1.5 text-xs font-bold text-[#1E5BFF] dark:bg-sky-500/15 dark:text-sky-400">
                <Laptop className="h-4 w-4" /> Business Series
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#0B1F4D] dark:text-white sm:text-3xl">
                Enterprise Reliability
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Certified ThinkPad, Latitude, and EliteBook systems engineered for all-day battery
                life, security, and corporate fleets.
              </p>

              <ul className="mt-5 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#1E5BFF]" /> Matte anti-glare FHD &amp; IPS displays
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#1E5BFF]" /> Upgradable NVMe SSD &amp; DDR4/DDR5 RAM
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#1E5BFF]" /> Local warranty &amp; bulk business supply
                </li>
              </ul>
            </div>

            <div className="my-6 overflow-hidden rounded-2xl bg-white/80 p-4 dark:bg-white/[0.03]">
              <img
                src="/images/product-business-laptops.webp"
                alt="NexLapTech Certified Business Laptops"
                loading="lazy"
                decoding="async"
                width={520}
                height={320}
                className="aspect-[16/10] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/products?category=business_laptops"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0B1F4D] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1E5BFF] dark:bg-[#1E5BFF] dark:hover:bg-[#1748D0]"
              >
                Explore Business Laptops
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products?category=premium_used_laptops"
                className="inline-flex h-11 items-center rounded-xl border border-slate-300 px-4 text-xs font-bold text-[#0B1F4D] transition-colors hover:border-[#1E5BFF] dark:border-white/15 dark:text-slate-200"
              >
                Certified Pre-Owned
              </Link>
            </div>
          </div>

          {/* Right: Gaming & Creator Laptops */}
          <div className="laptop-right group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#EEF2FF]/70 via-white to-[#F5F3FF]/70 p-8 dark:border-white/10 dark:from-[#0E1635] dark:to-[#070B1A]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Zap className="h-4 w-4" /> Gaming &amp; Creator Series
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#0B1F4D] dark:text-white sm:text-3xl">
                Uncompromised Frame Rates
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                High-wattage RTX graphics, high-refresh displays, and multi-heatpipe cooling for
                competitive gaming, 3D rendering, and video editing.
              </p>

              <ul className="mt-5 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Dedicated NVIDIA GeForce RTX GPUs
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> High-refresh 144Hz+ calibrated panels
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Custom thermal paste &amp; cooling tuning
                </li>
              </ul>
            </div>

            <div className="my-6 overflow-hidden rounded-2xl bg-white/80 p-4 dark:bg-white/[0.03]">
              <img
                src="/images/product-bulk-laptop-supply.webp"
                alt="NexLapTech Gaming and Creator Laptops"
                loading="lazy"
                decoding="async"
                width={520}
                height={320}
                className="aspect-[16/10] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/products?category=gaming_pcs"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E5BFF] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1748D0]"
              >
                Explore Gaming Systems
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex h-11 items-center rounded-xl border border-slate-300 px-4 text-xs font-bold text-[#0B1F4D] transition-colors hover:border-[#1E5BFF] dark:border-white/15 dark:text-slate-200"
              >
                Compare in Catalog
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive Side-by-Side Spec Comparison */}
        {showCompare && (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 dark:border-white/10 dark:bg-slate-900/80">
            <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10">
                  <th className="py-3 font-bold text-slate-500 dark:text-slate-400">Specification</th>
                  <th className="py-3 font-extrabold text-[#0B1F4D] dark:text-white">Business Laptops</th>
                  <th className="py-3 font-extrabold text-[#1E5BFF] dark:text-sky-400">Gaming &amp; Creator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                <tr>
                  <td className="py-3 font-semibold text-slate-600 dark:text-slate-300">Primary Workload</td>
                  <td className="py-3">Office, coding, ERP, portability</td>
                  <td className="py-3">3D CAD, AAA gaming, video rendering</td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-slate-600 dark:text-slate-300">Graphics</td>
                  <td className="py-3">Integrated Iris Xe / Radeon</td>
                  <td className="py-3">Dedicated NVIDIA RTX / Quadro</td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-slate-600 dark:text-slate-300">Chassis &amp; Cooling</td>
                  <td className="py-3">Lightweight magnesium / aluminum</td>
                  <td className="py-3">Dual-fan vapor / multi-heatpipe</td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-slate-600 dark:text-slate-300">Serviceability</td>
                  <td className="py-3">Tool-free RAM &amp; M.2 SSD upgrades</td>
                  <td className="py-3">Dual M.2 slots &amp; high-speed DDR5</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {laptopProducts.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {laptopProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
