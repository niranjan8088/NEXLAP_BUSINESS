"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Search, ShieldCheck, Truck, Wrench } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, isCompactViewport, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import { getSafeImageSrc } from "@/lib/utils";

const POPULAR_SEARCHES = [
  "Business Laptops",
  "1TB NVMe SSD",
  "16GB DDR4 RAM",
  "Gaming PC",
  "CCTV Camera",
];

const HERO_TRUST_ITEMS = [
  { label: "100% Certified Hardware", Icon: ShieldCheck },
  { label: "Local Warranty", Icon: Wrench },
  { label: "Tumkur Hub (572102)", Icon: Truck },
  { label: "Secure Checkout", Icon: Lock },
];

interface HeroSectionProps {
  featuredProduct?: Product;
  activePortals?: { label: string; href: string }[];
}

export default function HeroSection({ featuredProduct, activePortals = [] }: HeroSectionProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const desktopCardRef = useRef<HTMLDivElement>(null);
  const laptopCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: ANIMATION_CONFIG.ease.expoOut, force3D: true } });

      tl.fromTo(
        ".hero-line",
        { yPercent: 105, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 }
      )
        .fromTo(
          ".hero-desc",
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55 },
          "-=0.4"
        )
        .fromTo(
          ".hero-search",
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.5 },
          "-=0.35"
        )
        .fromTo(
          ".hero-cta",
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.06 },
          "-=0.3"
        )
        .fromTo(
          ".hero-visual-item",
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 },
          "-=0.55"
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual || prefersReducedMotion() || isCompactViewport()) return;

    const rotX = gsap.quickTo(visual, "rotationX", { duration: 0.5, ease: "power2.out" });
    const rotY = gsap.quickTo(visual, "rotationY", { duration: 0.5, ease: "power2.out" });

    const onMove = (event: MouseEvent) => {
      const rect = visual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(x * 8);
      rotX(-y * 6);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
    };

    visual.addEventListener("mousemove", onMove);
    visual.addEventListener("mouseleave", onLeave);
    return () => {
      visual.removeEventListener("mousemove", onMove);
      visual.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  const heroPrimaryImg = featuredProduct?.image
    ? getSafeImageSrc(featuredProduct.image)
    : "/images/product-business-laptops.webp";

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#EFF6FF]/60 dark:from-[#070B1A] dark:via-[#0B1228] dark:to-[#070B1A] pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32 border-b border-slate-200/70 dark:border-white/5"
    >
      {/* Subtle ambient electric-blue & soft-violet wash (no GPU blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-5%,rgba(30,91,255,0.10),rgba(99,102,241,0.04)_45%,transparent_75%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-5%,rgba(30,91,255,0.20),rgba(139,92,246,0.08)_45%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1E5BFF] dark:text-sky-400">
              NexLapTech • Tumkur &amp; Bengaluru
            </p>

            <h1 className="mt-4 max-w-5xl font-sans text-[clamp(2.35rem,4.6vw,4.35rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#101C3A] dark:text-white">
              <span className="block overflow-hidden">
                <span className="hero-line block">SMART TECHNOLOGY.</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line block bg-gradient-to-r from-[#2455F5] to-[#386CF6] bg-clip-text text-transparent dark:from-sky-400 dark:to-blue-400">
                  TRUSTED SERVICE.
                </span>
              </span>
            </h1>

            <p className="hero-desc mt-6 max-w-2xl text-base leading-relaxed text-[#64718A] dark:text-slate-300 sm:text-lg">
              Shop certified business laptops, gaming workstations, and enterprise hardware with
              local warranty and express delivery from NexLapTech Tumkur Hub (572102).
            </p>

            <form
              onSubmit={submitSearch}
              className="hero-search mt-8 flex max-w-2xl items-center gap-2 rounded-2xl border border-[#E7ECF5] bg-white p-2 shadow-[0_10px_28px_-12px_rgba(16,28,58,0.12)] focus-within:border-[#2455F5] focus-within:ring-4 focus-within:ring-[#2455F5]/15 dark:border-white/10 dark:bg-slate-900"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-[#2455F5] dark:text-sky-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search laptops, SSDs, RAM, workstations, CCTV..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-[#111B35] outline-none placeholder:text-[#64718A] dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2455F5] px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#386CF6]"
              >
                Search
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Popular Searches */}
            <div className="hero-cta mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#64718A] dark:text-slate-400">
                Popular:
              </span>
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/products?search=${encodeURIComponent(term)}`}
                  className="rounded-lg border border-[#E7ECF5] bg-[#F6F8FC] px-2.5 py-1 text-xs font-semibold text-[#111B35] transition-colors hover:border-[#2455F5]/40 hover:text-[#2455F5] dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  {term}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/products"
                className="hero-cta inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#101C3A] px-6 text-sm font-bold text-white shadow-[0_10px_28px_-10px_rgba(16,28,58,0.4)] transition-all hover:-translate-y-0.5 hover:bg-[#2455F5] dark:bg-[#2455F5] dark:hover:bg-[#386CF6]"
              >
                Explore Hardware
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="hero-cta inline-flex h-12 items-center justify-center rounded-xl border border-[#E7ECF5] bg-white px-6 text-sm font-bold text-[#101C3A] transition-colors hover:border-[#2455F5] hover:text-[#2455F5] dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-sky-400"
              >
                Book Service &amp; Upgrades
              </Link>
            </div>

            {/* Staggered Trust Indicators */}
            <div className="hero-cta mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {HERO_TRUST_ITEMS.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-xl border border-[#E7ECF5] bg-white px-3 py-2 text-[11px] font-semibold text-[#111B35] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#16A36A]" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>

            {activePortals.length > 0 && (
              <div className="hero-cta mt-6 flex flex-wrap gap-2">
                {activePortals.map((portal) => (
                  <Link
                    key={portal.href}
                    href={portal.href}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    Open {portal.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3D Interactive Hardware Composition */}
          <div
            ref={visualRef}
            style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
            className="relative mx-auto w-full max-w-xl lg:max-w-none"
          >
            <div className="relative rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-[#F5F8FF] to-[#EEF2FF]/70 p-6 sm:p-8 shadow-[0_30px_70px_-24px_rgba(11,31,77,0.18)] dark:border-white/10 dark:from-slate-900/90 dark:via-[#0D1633] dark:to-slate-950">
              <div className="grid grid-cols-12 items-center gap-4">
                <div
                  ref={laptopCardRef}
                  className="hero-visual-item col-span-7 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-slate-950/70"
                >
                  <img
                    src={heroPrimaryImg}
                    alt={featuredProduct?.title || "NexLapTech Certified Business Laptop"}
                    width={460}
                    height={340}
                    // @ts-ignore
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[4/3] w-full object-contain"
                  />
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/5">
                    <span className="truncate text-xs font-bold text-[#0B1F4D] dark:text-slate-100">
                      {featuredProduct?.title || "Certified Business Laptops"}
                    </span>
                    <Link
                      href={featuredProduct ? `/products/${featuredProduct.id}` : "/products?category=business_laptops"}
                      className="shrink-0 text-xs font-bold text-[#1E5BFF] dark:text-sky-400 hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </div>

                <div
                  ref={desktopCardRef}
                  className="hero-visual-item col-span-5 flex flex-col gap-4"
                >
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-slate-950/70">
                    <img
                      src="/images/product-gaming-desktops.webp"
                      alt="NexLapTech Workstation and Gaming Desktop"
                      width={320}
                      height={240}
                      decoding="async"
                      className="aspect-square w-full object-contain"
                    />
                    <p className="mt-2 text-xs font-bold text-[#0B1F4D] dark:text-slate-200">
                      Workstations &amp; PCs
                    </p>
                  </div>

                  <div className="rounded-2xl border border-blue-200/70 bg-[#0B1F4D] p-4 text-white shadow-sm dark:border-sky-500/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      Tumkur Hub • 572102
                    </p>
                    <p className="mt-1 text-sm font-bold leading-snug">
                      Local Warranty &amp; Same-Day Setup Support
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
