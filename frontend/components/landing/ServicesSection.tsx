"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Cpu, HardDrive, Laptop, ShieldCheck, Wrench, Headphones } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";

const VERIFIED_SERVICES = [
  {
    title: "Hardware Support",
    description: "Accurate diagnostics for motherboards, power supplies, displays, and thermal issues.",
    Icon: Wrench,
    href: "/services",
  },
  {
    title: "Laptop Servicing",
    description: "Screen replacement, battery servicing, keyboard repair, and hinge restoration.",
    Icon: Laptop,
    href: "/services",
  },
  {
    title: "Desktop Upgrades",
    description: "Processor, graphics card, cooling, and PSU upgrades with clean cable routing.",
    Icon: Cpu,
    href: "/services",
  },
  {
    title: "RAM & SSD Installation",
    description: "Speed up slow systems with genuine DDR4/DDR5 memory and NVMe SSD installation.",
    Icon: HardDrive,
    href: "/services",
  },
  {
    title: "Technical Assistance",
    description: "OS setup, driver optimization, Wi-Fi/LAN troubleshooting, and data backup.",
    Icon: Headphones,
    href: "/contact",
  },
  {
    title: "Warranty Support",
    description: "Transparent local warranty coordination and genuine replacement parts.",
    Icon: ShieldCheck,
    href: "/customer/requests",
  },
];

export default function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".service-card",
        { autoAlpha: 0, y: 24 },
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
      aria-labelledby="services-heading"
      className="relative bg-[#F8FAFC] py-24 dark:bg-[#070B1A] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
              Local Service Center
            </p>
            <h2
              id="services-heading"
              className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-5xl"
            >
              Services &amp; Support
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Reliable hardware repair, upgrades, and technical assistance delivered by trained
              technicians in Tumkur and Bengaluru.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-5 text-xs font-bold text-[#0B1F4D] transition-colors hover:border-[#1E5BFF] hover:text-[#1E5BFF] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
          >
            Book a Service
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_SERVICES.map(({ title, description, Icon, href }) => (
            <Link
              key={title}
              href={href}
              className="service-card group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1E5BFF]/40 hover:shadow-[0_18px_40px_-18px_rgba(11,31,77,0.14)] dark:border-white/10 dark:bg-slate-900/80"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#1E5BFF] transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#1E5BFF] group-hover:text-white dark:bg-sky-500/15 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-[#0B1F4D] dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  {description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E5BFF] dark:text-sky-400">
                Request support
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
