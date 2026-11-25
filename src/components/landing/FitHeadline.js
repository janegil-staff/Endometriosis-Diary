// src/components/landing/FitHeadline.js
"use client";

import { useLayoutEffect, useRef } from "react";

// First paint (server, before JavaScript): a size estimated from the title length and the header
// width (cqi; the header is a size container). The browser then measures the real text below.
const estimate = (text) =>
  `min(3rem, ${(100 / (0.66 * Math.max(text.length, 1))).toFixed(2)}cqi)`;

/**
 * Headline that always stays on one line: shrinks only when the text is wider than the space.
 * The largest size comes from the className (e.g. text-3xl sm:text-5xl).
 */
export default function FitHeadline({ children, className = "" }) {
  const ref = useRef(null);
  const text = typeof children === "string" ? children : "";

  useLayoutEffect(() => {
    const el = ref.current;
    const span = el?.firstElementChild;
    if (!el || !span) return;

    let lastWidth = -1;
    const fit = (force = false) => {
      const width = el.clientWidth;
      if (!force && width === lastWidth) return;
      lastWidth = width;
      el.style.fontSize = ""; // back to the class size = the largest allowed
      const max = parseFloat(getComputedStyle(el).fontSize);
      const ratio = width / span.getBoundingClientRect().width;
      if (ratio < 1) el.style.fontSize = `${Math.floor(max * ratio * 10) / 10}px`;
    };

    fit(true);
    const observer = new ResizeObserver(() => fit());
    observer.observe(el);
    document.fonts?.ready.then(() => fit(true));
    return () => observer.disconnect();
  }, [text]);

  return (
    <h1 ref={ref} className={`whitespace-nowrap ${className}`} style={{ fontSize: estimate(text) }}>
      <span>{children}</span>
    </h1>
  );
}
