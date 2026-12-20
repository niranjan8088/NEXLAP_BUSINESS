"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, Keyboard, Mouse, Tv, Usb, Wifi } from "lucide-react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import type { Product } from "@/lib/data";
import ProductCard from "@/components/landing/ProductCard";

interface AccessoriesShowcaseProps {
  products?: Product[];
}

const ACCESSORY_LINKS = [
  { label: "Mechanical Keyboards & Mice", href: "/products?category=peripherals", Icon: Keyboard },
  { label: "Wireless Mice", href: "/products?category=peripherals", Icon: Mouse },
  { label: "Headphones & Speakers", href: "/products?category=audio", Icon: Headphones },
  { label: "Monitors & Displays", href: "/products?category=monitors", Icon: Tv },
  { label: "USB Hubs, Adapters & Cables", href: "/products?category=usb_typec", Icon: Usb },
  { label: "Networking & Webcams", href: "/products?category=networking", Icon: Wifi },
];

export default function AccessoriesShowcase({ products = [] }: AccessoriesShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const accessoryProducts = products
    .filter((p) =>
      ["peripherals", "audio", "monitors", "usb_typec", "display_video", "networking"].includes(
        p.category
      )
    )
    .slice(0, 8);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".acc-stagger",
        { autoAlpha: 0, y: 24 },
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
      aria-labelledby="accessories-heading"
      className="relative bg-white py-24 dark:bg-[#070B1A] sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E5BFF] dark:text-sky-400">
              Desk Ecosystem
            </p>
            <h2
              id="accessories-heading"
              className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white sm:text-5xl"
            >
              Accessories Collection
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Complete your workstation with mechanical keyboards, ergonomic wireless mice, studio
              headphones, speakers, 4K monitors, webcams, laptop bags, USB-C hubs, and display
              cables.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ACCESSORY_LINKS.map(({ label, href, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="acc-stagger group flex items-center gap-3 rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-4 py-3 text-xs font-bold text-[#0B1F4D] transition-all hover:border-[#1E5BFF]/40 hover:bg-white hover:text-[#1E5BFF] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:text-sky-300"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#1E5BFF] dark:text-sky-400" />
                  <span className="truncate">{label}</span>
                  <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="acc-stagger group overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF]/60 p-6 shadow-sm dark:border-white/10 dark:from-slate-900 dark:to-slate-950 sm:p-8">
              <img
                src="/images/product-computer-accessories.webp"
                alt="NexLapTech Keyboards, Mice, Headphones, and Peripherals"
                loading="lazy"
                decoding="async"
                width={620}
                height={420}
                className="aspect-[16/10] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>
        </div>

        {accessoryProducts.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accessoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} className="acc-stagger" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
