"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Props = {
  html: string;
  stylesheet: string;
  title: string;
  minHeight?: number;
  children?: ReactNode;
};

/**
 * Renders a snippet inside an iframe with only the theme's stylesheet,
 * so what you see is exactly what the snippet does in a blank page.
 */
export function Preview({ html, stylesheet, title, minHeight = 0, children }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(Math.max(minHeight, 96));

  const srcDoc = useMemo(
    () => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${stylesheet}">
<style>html,body{background:var(--bg)}body{padding:2rem 1.75rem}</style>
</head>
<body>
${html}
<script>
document.addEventListener("click", (e) => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
document.addEventListener("submit", (e) => { if (e.target.method !== "dialog") e.preventDefault(); });
</script>
</body>
</html>`,
    [html, stylesheet],
  );

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    let resize: ResizeObserver | undefined;

    const syncTheme = () => {
      const root = iframe.contentDocument?.documentElement;
      if (!root) return;
      const theme = document.documentElement.dataset.theme;
      if (theme) root.dataset.theme = theme;
      else delete root.dataset.theme;
    };

    const measure = () => {
      const body = iframe.contentDocument?.body;
      if (body) setHeight(Math.max(minHeight, Math.ceil(body.getBoundingClientRect().height)));
    };

    const onLoad = () => {
      syncTheme();
      measure();
      resize?.disconnect();
      const body = iframe.contentDocument?.body;
      if (body) {
        resize = new ResizeObserver(measure);
        resize.observe(body);
      }
    };

    iframe.addEventListener("load", onLoad);
    if (iframe.contentDocument?.readyState === "complete" && iframe.contentDocument.body?.childElementCount) onLoad();

    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      iframe.removeEventListener("load", onLoad);
      resize?.disconnect();
      themeObserver.disconnect();
    };
  }, [srcDoc, minHeight]);

  return (
    <figure className="preview">
      <iframe ref={frame} title={title} srcDoc={srcDoc} style={{ height }} loading="lazy" />
      {children}
    </figure>
  );
}
