"use client";

import { useEffect, useRef } from "react";

/** An iframe that follows the site's light/dark choice. */
export function Frame({
  src,
  title,
  className,
  loading = "lazy",
  onLoad,
}: {
  src: string;
  title: string;
  className?: string;
  loading?: "lazy" | "eager";
  onLoad?: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    const sync = () => {
      const root = iframe.contentDocument?.documentElement;
      if (!root) return;
      const theme = document.documentElement.dataset.theme;
      if (theme) root.dataset.theme = theme;
      else delete root.dataset.theme;
    };
    iframe.addEventListener("load", sync);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      iframe.removeEventListener("load", sync);
      observer.disconnect();
    };
  }, []);

  return <iframe ref={frame} src={src} title={title} className={className} loading={loading} onLoad={onLoad} />;
}
