"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Monitor, Server, Shield } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";

interface WorkstationShowcaseProps {
  products?: Product[];
}

const CAPABILITIES = [
  {
    title: "Multi-Monitor Workspaces",
    description: "Drive dual or triple 4K displays for financial desks, engineering teams, and studios.",
    Icon: Monitor,
  },
  {
    title: "Enterprise Expansion",
    description: "Multi-bay chassis with PCIe Gen4/Gen5 lanes, redundant power, and ECC memory support.",
    Icon: Layers,
  },
  {
    title: "Server & Rack Readiness",
    description: "Configured for local office virtualization, NAS storage, and uninterrupted uptime.",
    Icon: Server,
  },
  {
    title: "Verified Thermal Stability",
    description: "Every workstation passes burn-in diagnostics before dispatch from our Karnataka hubs.",
    Icon: Shield,
  },
];

export default function WorkstationShowcase({ products = [] }: WorkstationShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const workstationProducts = products
    .filter((p) => ["servers", "desktop_systems", "monitors"].includes(p.category))
    .slice(0, 4);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ws-reveal",
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.1,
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
      aria-labelledby="workstation-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#070B1A] via-[#0B1F4D] to-[#070B1A] py-24 text-white sm:py-36"
    >
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.16) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_0%,rgba(30,91,255,0.22),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="ws-reveal lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              Enterprise Infrastructure
            </p>
            <h2
              id="workstation-heading"
              className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              Workstations &amp; Professional Systems
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Engineered for architecture firms, software teams, and commercial operations requiring
              sustained compute throughput, multi-display setups, and dependable local support.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CAPABILITIES.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="ws-reveal rounded-2xl border border-white/10 bg-slate-950/45 p-4 transition-colors hover:border-sky-400/35"
                >
                  <Icon className="h-5 w-5 text-sky-400" />
                  <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{description}</p>
                </div>
              ))}
            </div>

            <div className="ws-reveal mt-8 flex flex-wrap gap-3">
              <Link
                href="/products?category=servers"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E5BFF] px-6 text-sm font-bold text-white shadow-[0_12px_30px_-10px_rgba(30,91,255,0.6)] transition-colors hover:bg-[#1748D0]"
              >
                Explore Workstations
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center rounded-xl border border-white/20 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Consult Enterprise Team
              </Link>
            </div>
          </div>

          <div className="ws-reveal lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)] sm:p-8">
              <img
                src="/images/product-gaming-desktops.webp"
                alt="NexLapTech Professional Workstation Tower"
                loading="lazy"
                decoding="async"
                width={640}
                height={480}
                className="aspect-[4/3] w-full object-contain"
              />
            </div>
          </div>
        </div>

        {workstationProducts.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workstationProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="dark" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
