"use client";

import { useEffect, useRef, useState } from "react";
import { vars } from "@/lib/css-vars";
import { Frame } from "./frame";

export type TourTheme = { slug: string; title: string; tagline: string };

/** In the tour the example is one still screen: its hero fills the frame, the rest of the page is left out. */
const HERO_ONLY = `
  html { overflow: hidden; }
  body { display: flex; flex-direction: column; min-height: 100vh; }
  main { display: flex; flex: 1; flex-direction: column; }
  main > :first-child { flex: 1 0 auto; }
  main > :not(:first-child), body > footer { display: none; }
`;

/**
 * The example page under every theme, full screen. While motion is allowed the screen pins under the header for
 * one screen of scrolling per theme, and the pages slide sideways with the scroll in parallax: each page moves
 * slower than its panel, so the next theme opens over the last. The motion is CSS scroll-driven (landing.css), so it
 * never waits on JavaScript; this component only lights up the button of the theme in view, and drives the motion
 * through --progress where the browser lacks scroll timelines.
 * Scrolling is never intercepted. With reduced motion it is a plain switcher; the buttons work in both.
 */
export function ThemeTour({ themes }: { themes: TourTheme[] }) {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const pinned = useRef(false);
  const count = themes.length;

  /** Where the pinned stretch starts on the page, and how long it is. */
  const measure = () => {
    const element = pin.current;
    const box = sticky.current;
    if (!element || !box) return null;
    const offset = parseFloat(getComputedStyle(box).top) || 0;
    return {
      start: element.getBoundingClientRect().top + window.scrollY - offset,
      distance: element.offsetHeight - box.offsetHeight,
    };
  };

  // Load the other themes' pages once the section is close: they sit off to the side, where lazy iframes never load.
  useEffect(() => {
    const element = pin.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pinned.current = true;
    const scrollDriven = CSS.supports("animation-timeline: view()");

    let geometry = measure();
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!geometry || geometry.distance <= 0) return;
      const progress = Math.min(1, Math.max(0, (window.scrollY - geometry.start) / geometry.distance));
      if (!scrollDriven) element.style.setProperty("--progress", progress.toFixed(4));
      setActive(Math.round(progress * (count - 1)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      geometry = measure();
      onScroll();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      pinned.current = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [count]);

  const go = (index: number) => {
    const geometry = measure();
    if (!pinned.current || !geometry) return setActive(index);
    window.scrollTo({ top: geometry.start + (geometry.distance * index) / (count - 1), behavior: "smooth" });
  };

  const current = themes[active];
  const href = (slug: string) => `/raw/${slug}/examples/landing.html`;

  return (
    <section ref={section} className="tour" aria-labelledby="tour-title" style={vars({ count, active })}>
      <div className="page tour-intro">
        <div className="section-intro">
          <p className="eyebrow">Live preview</p>
          <h2 id="tour-title" className="section-title">
            Same HTML.
            <br />
            <span className="tour-title-muted">Every theme.</span>
          </h2>
        </div>
        <p className="muted tour-intro-note">Only the stylesheet changes.</p>
      </div>

      <div ref={pin} className="tour-pin">
        <div ref={sticky} className="tour-sticky">
          <div className="tour-track">
            {themes.map((theme, index) => (
              <figure key={theme.slug} className="tour-slide" style={vars({ slide: index })} inert={index !== active}>
                {index === 0 || near ? (
                  <Frame
                    src={href(theme.slug)}
                    title={`${theme.title} example landing page`}
                    className="tour-frame"
                    css={HERO_ONLY}
                    loading={index === 0 ? "lazy" : "eager"}
                  />
                ) : (
                  <div className="tour-frame" />
                )}
                <figcaption className="sr-only">The example app with the {theme.title} theme.</figcaption>
              </figure>
            ))}
          </div>

          <div className="tour-dock">
            <span className="tour-dock-hint" aria-hidden="true">
              <span className="tour-hint-mouse" />
            </span>
            <div className="tour-tabs" role="group" aria-label="Theme">
              {themes.map((theme, index) => (
                <button key={theme.slug} type="button" className="tour-tab" aria-pressed={index === active} onClick={() => go(index)}>
                  <span className="tour-tab-index">{String(index + 1).padStart(2, "0")}</span>
                  {theme.title}
                </button>
              ))}
            </div>
            <p className="tour-taglines">
              {themes.map((theme, index) => (
                <span key={theme.slug} data-active={index === active || undefined} aria-hidden={index !== active || undefined}>
                  {theme.tagline}
                </span>
              ))}
            </p>
            <a className="tour-open" href={href(current.slug)} target="_blank" rel="noopener noreferrer">
              Open
              <span aria-hidden="true"> ↗</span>
              <span className="sr-only"> the {current.title} example in a new tab</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
