"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Cpu, HardDrive, MemoryStick, Monitor } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, isCompactViewport, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";

interface DesktopShowcaseProps {
  products?: Product[];
}

const LAYERED_SPECS = [
  {
    label: "Processor Architecture",
    value: "Intel Core & AMD Ryzen Series",
    detail: "Multi-core compute tuned for enterprise workflows and sustained loads.",
    Icon: Cpu,
  },
  {
    label: "Graphics Pipeline",
    value: "Dedicated & Integrated GPUs",
    detail: "Hardware-accelerated rendering, CAD visualization, and multi-monitor output.",
    Icon: Monitor,
  },
  {
    label: "High-Speed Memory",
    value: "DDR4 & DDR5 Dual-Channel",
    detail: "Expandable DIMM configurations tested for thermal and voltage stability.",
    Icon: MemoryStick,
  },
  {
    label: "NVMe Storage",
    value: "PCIe Gen4 Solid State",
    detail: "Rapid boot times, instant project loading, and secondary RAID expansion.",
    Icon: HardDrive,
  },
];

export default function DesktopShowcase({ products = [] }: DesktopShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  const desktopProducts = products
    .filter((p) => ["desktop_systems", "gaming_pcs", "desktop_components"].includes(p.category))
    .slice(0, 4);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { x: isCompactViewport() ? 0 : 36, y: isCompactViewport() ? 20 : 0, autoAlpha: 0 },
          {
            x: 0,
            y: 0,
            autoAlpha: 1,
            duration: ANIMATION_CONFIG.duration.base,
            ease: ANIMATION_CONFIG.ease.expoOut,
            force3D: true,
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: ANIMATION_CONFIG.scroll.start,
              once: true,
            },
          }
        );
      }

      gsap.fromTo(
        ".desktop-spec-item",
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.1,
          ease: ANIMATION_CONFIG.ease.expoOut,
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".desktop-specs-grid",
            start: ANIMATION_CONFIG.scroll.start,
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion() || isCompactViewport()) return;

    const rotX = gsap.quickTo(stage, "rotationX", { duration: 0.45, ease: "power2.out" });
    const rotY = gsap.quickTo(stage, "rotationY", { duration: 0.45, ease: "power2.out" });

    const onMove = (e: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(x * 7);
      rotX(-y * 5);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
    };

    stage.addEventListener("mousemove", onMove);
    stage.addEventListener("mouseleave", onLeave);
    return () => {
      stage.removeEventListener("mousemove", onMove);
      stage.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="desktop-experience-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-[#EFF6FF]/75 to-white py-24 dark:from-[#091024] dark:via-[#0D1736] dark:to-[#070B1A] sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
              Desktop Engineering
            </p>
            <h2
              id="desktop-experience-heading"
              className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-5xl"
            >
              Built for Precision. Ready to Expand.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              From compact office towers to custom liquid-cooled performance rigs, every NexLapTech
              desktop is assembled, stress-tested, and backed by local service support in Tumkur and
              Bengaluru.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products?category=desktop_systems"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E5BFF] px-6 text-sm font-bold text-white shadow-[0_12px_30px_-10px_rgba(30,91,255,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#1748D0]"
              >
                Shop Desktops
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-bold text-[#0B1F4D] transition-colors hover:border-[#1E5BFF] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
              >
                Request Custom Build
              </Link>
            </div>
          </div>

          <div
            ref={stageRef}
            style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
            className="lg:col-span-7"
          >
            <div
              ref={imageWrapRef}
              className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(11,31,77,0.16)] dark:border-white/10 dark:bg-slate-900/85 sm:p-10"
            >
              <img
                src="/images/product-custom-pc-assembly.webp"
                alt="NexLapTech Desktop Computer Architecture"
                loading="lazy"
                decoding="async"
                width={760}
                height={480}
                className="relative z-10 mx-auto aspect-[16/10] w-full max-w-xl object-contain"
              />
            </div>
          </div>
        </div>

        {/* Layered Spec Cards */}
        <div className="desktop-specs-grid mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAYERED_SPECS.map(({ label, value, detail, Icon }) => (
            <div
              key={label}
              className="desktop-spec-item rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1E5BFF]/35 dark:border-white/10 dark:bg-slate-900/80"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#1E5BFF] dark:bg-sky-500/15 dark:text-sky-400">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <h3 className="mt-1 text-base font-extrabold text-[#0B1F4D] dark:text-white">
                {value}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {detail}
              </p>
            </div>
          ))}
        </div>

        {desktopProducts.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {desktopProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
