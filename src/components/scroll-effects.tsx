"use client";

import { useEffect } from "react";

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Landing page motion. Adds .is-in to [data-reveal] elements as they scroll into view, counts [data-count]
 * numbers up from zero inside them, and feeds the pointer position to [data-spotlight] as --mx / --my.
 * Also keeps data-top on <html> in step with the scroll position, for the header over the hero.
 * The CSS in landing.css does the rest. Mount once per page: it scans the DOM when it mounts.
 */
export function ScrollEffects() {
  // Not motion, so it runs under reduced motion too.
  useEffect(() => {
    const update = () => document.documentElement.toggleAttribute("data-top", window.scrollY <= 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((element) => element.classList.add("is-in"));
      return;
    }

    const frames = new Set<number>();
    const countUp = (element: HTMLElement) => {
      const target = Number(element.dataset.count);
      if (!Number.isFinite(target) || target === 0) return;
      const start = performance.now();
      const duration = 1200 + Math.min(target, 60) * 10;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        element.textContent = String(Math.round(easeOut(progress) * target));
        if (progress < 1) frames.add(requestAnimationFrame(tick));
      };
      element.textContent = "0";
      frames.add(requestAnimationFrame(tick));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reveal what is on screen, and anything already scrolled past (a restored scroll position).
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          const element = entry.target as HTMLElement;
          element.classList.add("is-in");
          if (entry.isIntersecting) element.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
          observer.unobserve(element);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    targets.forEach((element) => observer.observe(element));

    const onPointerMove = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest<HTMLElement>("[data-spotlight]");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    document.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      observer.disconnect();
      document.removeEventListener("pointermove", onPointerMove);
      frames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, []);

  return null;
}
