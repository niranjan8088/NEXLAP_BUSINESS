"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircuitBoard, Cpu, HardDrive, Layers, MemoryStick, Zap } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";
import { cn } from "@/lib/utils";

interface ComponentShowcaseProps {
  products?: Product[];
}

const COMPONENT_TILES = [
  {
    id: "storage",
    title: "NVMe & SATA SSDs",
    detail: "PCIe Gen4 & Gen3 solid state storage for instant OS boot and rapid file transfers.",
    specs: ["Form Factors: M.2 2280 & 2.5-inch SATA", "Interfaces: PCIe Gen4 x4 / SATA III", "Use Case: OS Boot, Editing & Database Speed"],
    categories: ["storage"],
    href: "/products?category=storage",
    Icon: HardDrive,
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    id: "ram",
    title: "DDR4 & DDR5 RAM",
    detail: "Desktop UDIMM & laptop SODIMM memory kits.",
    specs: ["Types: DDR4 & DDR5 UDIMM / SODIMM", "Capacities: 8GB, 16GB, 32GB Modules", "Use Case: Multitasking, Virtualization & CAD"],
    categories: ["ram"],
    href: "/products?category=ram",
    Icon: MemoryStick,
    span: "lg:col-span-1 lg:row-span-1",
  },
  {
    id: "cpu",
    title: "Processors (CPUs)",
    detail: "Intel Core & AMD Ryzen desktop chips.",
    specs: ["Platforms: Intel LGA & AMD AM4/AM5", "Workload: Multi-core compilation & rendering", "Testing: Thermal & voltage validated"],
    categories: ["desktop_components"],
    href: "/products?category=desktop_components",
    Icon: Cpu,
    span: "lg:col-span-1 lg:row-span-1",
  },
  {
    id: "gpu",
    title: "Graphics Cards",
    detail: "Dedicated GPUs for rendering & gaming.",
    specs: ["Architecture: NVIDIA GeForce RTX & Workstation", "Outputs: Multi-monitor HDMI & DisplayPort", "Use Case: 3D Modeling, AI & Gaming"],
    categories: ["desktop_components"],
    href: "/products?category=desktop_components",
    Icon: Layers,
    span: "lg:col-span-1 lg:row-span-1",
  },
  {
    id: "power",
    title: "Motherboards & PSUs",
    detail: "Certified boards & 80+ power supplies.",
    specs: ["Boards: ATX / mATX Business & Pro Series", "Power: 80+ Certified SMPS & Adapters", "Support: Clean fitting & cable routing"],
    categories: ["power", "desktop_components"],
    href: "/products?category=power",
    Icon: CircuitBoard,
    span: "lg:col-span-1 lg:row-span-1",
  },
] as const;

const UPGRADE_STEPS = [
  {
    step: "01",
    title: "Compatibility Check",
    text: "Match motherboard socket, DDR generation, and M.2 form factor.",
  },
  {
    step: "02",
    title: "Genuine Hardware",
    text: "Select sealed RAM, NVMe storage, GPU, or 80+ certified PSU.",
  },
  {
    step: "03",
    title: "Pro Installation",
    text: "Clean fitting, thermal management, and stability verification.",
  },
];

export default function ComponentShowcase({ products = [] }: ComponentShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>(COMPONENT_TILES[0].id);

  const selectedTile = COMPONENT_TILES.find((t) => t.id === selectedId) || COMPONENT_TILES[0];

  const matchingProducts = products
    .filter((p) => (selectedTile.categories as readonly string[]).includes(p.category))
    .slice(0, 4);

  const fallbackProducts =
    matchingProducts.length > 0
      ? matchingProducts
      : products
          .filter((p) =>
            ["storage", "ram", "desktop_components", "laptop_components", "power", "thermal_cooling"].includes(
              p.category
            )
          )
          .slice(0, 4);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".comp-tile",
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.07,
          ease: ANIMATION_CONFIG.ease.expoOut,
          force3D: true,
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".comp-bento",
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
      aria-labelledby="components-heading"
      className="relative bg-[#F6F8FC] py-24 dark:bg-[#090F24] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2455F5] dark:text-sky-400">
              Internal Architecture
            </p>
            <h2
              id="components-heading"
              className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#101C3A] dark:text-white sm:text-5xl"
            >
              Components &amp; Upgrades
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#64718A] dark:text-slate-300 sm:text-base">
              Select a hardware module below to inspect upgrade specifications and browse genuine
              compatible components.
            </p>
          </div>

          <Link
            href="/products?category=desktop_components"
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-xl bg-[#101C3A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#2455F5] dark:bg-[#2455F5] dark:hover:bg-[#386CF6]"
          >
            <Zap className="h-4 w-4" />
            Upgrade Your System
          </Link>
        </div>

        {/* Mathematically exact 4x2 gapless dense Bento: (2x2) + 4*(1x1) = 8 cells */}
        <div className="comp-bento mt-12 grid grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          {COMPONENT_TILES.map((tile, idx) => {
            const { id, title, detail, href, Icon, span } = tile;
            const isSelected = selectedId === id;
            return (
              <div
                key={id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(id);
                  }
                }}
                className={cn(
                  "comp-tile group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 transition-all duration-300 hover:-translate-y-1 dark:bg-slate-900/80",
                  isSelected
                    ? "border-[#2455F5] ring-2 ring-[#2455F5]/15 shadow-[0_18px_40px_-20px_rgba(36,85,245,0.28)]"
                    : "border-[#E7ECF5] hover:border-[#2455F5]/40 dark:border-white/10",
                  span
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                        isSelected
                          ? "bg-[#2455F5] text-white"
                          : "bg-[#F6F8FC] text-[#2455F5] group-hover:bg-[#2455F5] group-hover:text-white dark:bg-sky-500/15 dark:text-sky-400"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-[#2455F5]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#2455F5] dark:text-sky-300">
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-[#101C3A] dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#64718A] dark:text-slate-300 sm:text-sm">
                    {detail}
                  </p>
                </div>

                {idx === 0 && (
                  <div className="my-6 overflow-hidden rounded-xl bg-[#F6F8FC] p-4 dark:bg-white/[0.03]">
                    <img
                      src="/images/poster-products-800.webp"
                      alt="NexLapTech RAM, NVMe SSD, and Internal Components"
                      loading="lazy"
                      decoding="async"
                      width={460}
                      height={260}
                      className="aspect-[16/10] w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                )}

                <Link
                  href={href}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#2455F5] hover:underline dark:text-sky-400"
                >
                  Shop {title}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Interactive Selected Component Specifications + Upgrade Pathway */}
        <div className="mt-8 rounded-2xl border border-[#E7ECF5] bg-white p-6 dark:border-white/10 dark:bg-slate-900/80 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2455F5] dark:text-sky-400">
                Selected Upgrade Module
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#101C3A] dark:text-white">
                {selectedTile.title}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {selectedTile.specs.map((spec) => (
                  <li
                    key={spec}
                    className="rounded-lg border border-[#E7ECF5] bg-[#F6F8FC] px-3 py-1.5 text-xs font-semibold text-[#111B35] dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    {spec}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={selectedTile.href}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2455F5] px-5 text-xs font-bold text-white transition-colors hover:bg-[#386CF6]"
            >
              Browse {selectedTile.title}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 border-t border-[#E7ECF5] pt-6 dark:border-white/10 md:grid-cols-3">
            {UPGRADE_STEPS.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#101C3A] text-xs font-extrabold text-white dark:bg-[#2455F5]">
                  {item.step}
                </span>
                <div>
                  <h4 className="text-sm font-extrabold text-[#101C3A] dark:text-white">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#64718A] dark:text-slate-300">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {fallbackProducts.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fallbackProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
