"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CreditCard,
  Headphones,
  MapPin,
  Truck,
} from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import { business } from "@/lib/data";

const TRUST_PILLARS = [
  {
    title: "Certified Products",
    description: "Genuine laptops, components, and peripherals sourced with verified serials.",
    Icon: BadgeCheck,
  },
  {
    title: "Local Support",
    description: "Direct technician access for diagnostics, upgrades, and post-purchase care.",
    Icon: Headphones,
  },
  {
    title: "Tumkur & Bengaluru Presence",
    description: "Serving Upparahalli, Tumkur (572101 / 572102) and Bengaluru service areas.",
    Icon: MapPin,
  },
  {
    title: "Secure Payments",
    description: "Protected online checkout and transparent GST-compliant billing.",
    Icon: CreditCard,
  },
  {
    title: "Warranty Assistance",
    description: "Structured local warranty guidance and tracked service requests.",
    Icon: Award,
  },
  {
    title: "Flexible Delivery Options",
    description: "Local dispatch from Tumkur Hub and regional shipping across Karnataka.",
    Icon: Truck,
  },
];

export default function TrustSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".trust-item",
        { autoAlpha: 0, y: 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: 0.07,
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
      aria-labelledby="why-nexlaptech-heading"
      className="relative bg-white py-24 dark:bg-[#090F24] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
            Why NexLapTech
          </p>
          <h2
            id="why-nexlaptech-heading"
            className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-5xl"
          >
            Built on Hardware Authenticity &amp; Local Accountability.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST_PILLARS.map(({ title, description, Icon }) => (
            <div
              key={title}
              className="trust-item rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-6 dark:border-white/10 dark:bg-slate-900/75"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#1E5BFF] dark:bg-sky-500/15 dark:text-sky-400">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-extrabold text-[#0B1F4D] dark:text-white">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {description}
              </p>
            </div>
          ))}
        </div>

        {/* Final CTA Block */}
        <div className="trust-item mt-20 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F4D] via-[#122D6E] to-[#1E5BFF] p-8 text-white shadow-[0_30px_70px_-24px_rgba(11,31,77,0.5)] sm:p-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-300">
                NexLapTech • Karnataka
              </p>
              <h2 className="mt-3 max-w-3xl font-sans text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                YOUR NEXT TECHNOLOGY UPGRADE STARTS HERE.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
                Explore certified laptops, custom desktops, components, and local IT servicing from
                our Tumkur and Bengaluru hubs.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-[#0B1F4D] transition-transform hover:-translate-y-0.5"
                >
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white transition-colors hover:bg-white/20"
                >
                  Contact NexLapTech
                </Link>
                <Link
                  href="/services"
                  className="inline-flex h-12 items-center rounded-xl border border-white/20 px-5 text-sm font-semibold text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Service Assistance
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-slate-950/50 p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Store &amp; Service Hubs
              </p>
              <ul className="mt-4 space-y-3 text-xs text-slate-100 sm:text-sm">
                {business.branches.map((branch) => (
                  <li key={branch.name} className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                    <div>
                      <span className="font-bold">{branch.name}</span>
                      <span className="block text-xs text-blue-200">{branch.location}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
