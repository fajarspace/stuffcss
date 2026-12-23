"use client";

import { useEffect, useRef } from "react";

/** An iframe that follows the site's light/dark choice. `css` adds rules to the page inside, for this frame only. */
export function Frame({
  src,
  srcDoc,
  title,
  className,
  loading = "lazy",
  css,
  onLoad,
}: {
  src?: string;
  srcDoc?: string;
  title: string;
  className?: string;
  loading?: "lazy" | "eager";
  css?: string;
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
      if (css && !root.querySelector("style[data-frame]")) {
        const style = root.ownerDocument.createElement("style");
        style.dataset.frame = "";
        style.textContent = css;
        root.append(style);
      }
    };
    iframe.addEventListener("load", sync);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      iframe.removeEventListener("load", sync);
      observer.disconnect();
    };
  }, [css]);

  return <iframe ref={frame} src={src} srcDoc={srcDoc} title={title} className={className} loading={loading} onLoad={onLoad} />;
}
