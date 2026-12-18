"use client";
import { useEffect } from "react";

const frame = (deg: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d2ae8"/><stop offset="1" stop-color="#00b8c4"/></linearGradient></defs><rect width="40" height="40" rx="12" fill="url(#g)"/><path d="M11 20.5v5.6c0 2.6 4.4 4.9 9 4.9s9-2.3 9-4.9v-5.6L20 25.2z" fill="#fff" fill-opacity=".82"/><path d="M20 9 36 16.8 20 24.6 4 16.8z" fill="#fff"/><g transform="rotate(${deg} 32.5 17.8)"><path d="M32.5 17.8v8" stroke="#ffd36b" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="32.5" cy="27.2" r="1.9" fill="#ffd36b"/></g></svg>`,
  )}`;

/** Chrome doesn't animate SVG favicons, so swap a few frames of the swinging tassel. */
export function FaviconAnimator() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.type = "image/svg+xml";
    const frames = Array.from({ length: 12 }, (_, i) => frame(Math.round(14 * Math.sin((i / 12) * Math.PI * 2))));
    let i = 0;
    const el = link;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      el.href = frames[i++ % frames.length];
    }, 160);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
