"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ANIMATION_CONFIG, ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabelledBy?: string;
  staggerSelector?: string;
  yOffset?: number;
}

export default function AnimatedSection({
  children,
  className,
  id,
  ariaLabelledBy,
  staggerSelector,
  yOffset = 28,
}: AnimatedSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const targets = staggerSelector ? el.querySelectorAll(staggerSelector) : [el];
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: yOffset },
        {
          autoAlpha: 1,
          y: 0,
          duration: ANIMATION_CONFIG.duration.base,
          stagger: staggerSelector ? ANIMATION_CONFIG.stagger.base : 0,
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
  }, [staggerSelector, yOffset]);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn("relative w-full", className)}
    >
      {children}
    </section>
  );
}
