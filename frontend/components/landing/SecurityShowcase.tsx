"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Eye, HardDrive, ShieldCheck } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";

interface SecurityShowcaseProps {
  products?: Product[];
}

const SECURITY_HIGHLIGHTS = [
  {
    title: "HD & IP Surveillance Cameras",
    description: "Indoor dome, outdoor weatherproof bullet, and night-vision CCTV systems.",
    Icon: Camera,
  },
  {
    title: "NVR & DVR Storage Systems",
    description: "Continuous multi-channel recording with surveillance-grade hard drives.",
    Icon: HardDrive,
  },
  {
    title: "Mobile Remote Monitoring",
    description: "Secure mobile app viewing configuration for homes, offices, and warehouses.",
    Icon: Eye,
  },
  {
    title: "On-Site Installation & Service",
    description: "Cabling, power setup, and post-installation maintenance across Tumkur & Bengaluru.",
    Icon: ShieldCheck,
  },
];

export default function SecurityShowcase({ products = [] }: SecurityShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const securityProducts = products
    .filter((p) => ["cctv", "cctv_security"].includes(p.category))
    .slice(0, 4);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".sec-reveal",
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.08,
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
      aria-labelledby="security-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#0B1F4D] via-[#132B66] to-[#F8FAFC] py-24 dark:from-[#070B1A] dark:via-[#0D193B] dark:to-[#070B1A] sm:py-36"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="sec-reveal lg:col-span-6">
            <div className="group overflow-hidden rounded-3xl border border-white/15 bg-slate-950/70 p-6 shadow-2xl sm:p-8">
              <img
                src="/images/product-cctv-systems.webp"
                alt="NexLapTech CCTV Cameras and NVR Security Systems"
                loading="lazy"
                decoding="async"
                width={620}
                height={420}
                className="aspect-[16/10] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

          <div className="sec-reveal lg:col-span-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
              Surveillance &amp; Protection
            </p>
            <h2
              id="security-heading"
              className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              CCTV &amp; Security Systems
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Protect offices, retail stores, and homes with HD/IP CCTV cameras, NVR recorders,
              BNC/PoE accessories, and complete on-site installation support.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SECURITY_HIGHLIGHTS.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/15 bg-slate-950/60 p-4"
                >
                  <Icon className="h-5 w-5 text-sky-300" />
                  <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{description}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products?category=cctv"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E5BFF] px-6 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#1748D0]"
              >
                Explore Security Solutions
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center rounded-xl border border-white/25 bg-white/10 px-6 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                Book CCTV Installation
              </Link>
            </div>
          </div>
        </div>

        {securityProducts.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {securityProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
