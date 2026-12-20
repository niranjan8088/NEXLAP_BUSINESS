"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Gamepad2,
  Headphones,
  Laptop,
  MemoryStick,
  Monitor,
  Server,
  ShieldCheck,
  Tv,
} from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";

const CATEGORY_SHOWCASE_ITEMS = [
  {
    id: "desktop-computers",
    title: "Desktop Computers",
    subtitle: "Office & performance towers",
    href: "/products?category=desktop_systems",
    image: "/images/product-bulk-desktop-supply.webp",
    Icon: Monitor,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "business-laptops",
    title: "Business Laptops",
    subtitle: "Enterprise ultrabooks & ProBooks",
    href: "/products?category=business_laptops",
    image: "/images/product-business-laptops.webp",
    Icon: Laptop,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "gaming-laptops",
    title: "Gaming Laptops",
    subtitle: "High-refresh GPU systems",
    href: "/products?category=gaming_pcs",
    image: "/images/product-gaming-desktops.webp",
    Icon: Gamepad2,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "workstations",
    title: "Workstations",
    subtitle: "CAD, 3D & server-grade builds",
    href: "/products?category=servers",
    image: "/images/product-custom-pc-assembly.webp",
    Icon: Server,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "components",
    title: "Components",
    subtitle: "CPUs, GPUs, boards & PSUs",
    href: "/products?category=desktop_components",
    image: "/images/poster-products-800.webp",
    Icon: Cpu,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "ram-ssd",
    title: "RAM & SSD",
    subtitle: "DDR4/DDR5 & NVMe upgrades",
    href: "/products?category=ram",
    image: "/images/product-bulk-laptop-supply.webp",
    Icon: MemoryStick,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "monitors",
    title: "Monitors",
    subtitle: "IPS, 4K & high-Hz displays",
    href: "/products?category=monitors",
    image: "/images/product-computer-accessories.webp",
    Icon: Tv,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "accessories",
    title: "Accessories",
    subtitle: "Keyboards, mice, audio & hubs",
    href: "/products?category=peripherals",
    image: "/images/product-computer-accessories.webp",
    Icon: Headphones,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
  {
    id: "cctv-security",
    title: "CCTV & Security",
    subtitle: "HD cameras & NVR systems",
    href: "/products?category=cctv",
    image: "/images/product-cctv-systems.webp",
    Icon: ShieldCheck,
    spanClass: "md:col-span-2 lg:col-span-4",
  },
] as const;

export default function CategoryShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cat-card",
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.06,
          ease: ANIMATION_CONFIG.ease.expoOut,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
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
      aria-labelledby="explore-categories-heading"
      className="relative bg-white py-24 dark:bg-[#070B1A] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
              Hardware Departments
            </p>
            <h2
              id="explore-categories-heading"
              className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-4xl"
            >
              Explore Technology Categories
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#1E5BFF] transition-colors hover:text-[#1748D0] dark:text-sky-400"
          >
            View full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 12-col gapless dense grid: 9 cards * 4 cols = 36 cols (3 full rows on desktop) */}
        <div className="mt-12 grid grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-12">
          {CATEGORY_SHOWCASE_ITEMS.map(({ id, title, subtitle, href, image, Icon, spanClass }) => (
            <Link
              key={id}
              href={href}
              className={`cat-card group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#F8FAFC] to-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#1E5BFF]/40 hover:from-[#EFF6FF]/60 hover:shadow-[0_16px_36px_-18px_rgba(30,91,255,0.22)] dark:border-white/10 dark:from-slate-900/80 dark:to-slate-950 ${spanClass}`}
            >
              <div className="relative z-10 min-w-0 flex-1">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#1E5BFF] transition-colors duration-300 group-hover:bg-[#1E5BFF] group-hover:text-white dark:bg-sky-500/15 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-extrabold text-[#0B1F4D] transition-colors group-hover:text-[#1E5BFF] dark:text-white dark:group-hover:text-sky-300">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1E5BFF] dark:text-sky-400">
                  Browse
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>

              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white/80 p-2 dark:bg-white/[0.03]">
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  width={120}
                  height={120}
                  className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
