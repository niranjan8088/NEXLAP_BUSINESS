"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window === "undefined") return false;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });
    registered = true;
  }
  return true;
}

export const ANIMATION_CONFIG = {
  ease: {
    expoOut: "power3.out",
    smooth: "power2.out",
    inOut: "power2.inOut",
  },
  duration: {
    fast: 0.45,
    base: 0.75,
    slow: 1.05,
  },
  stagger: {
    tight: 0.06,
    base: 0.1,
    relaxed: 0.14,
  },
  scroll: {
    start: "top 84%",
    startEarly: "top 90%",
    scrubSmooth: 0.85,
  },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

export { gsap, ScrollTrigger };
