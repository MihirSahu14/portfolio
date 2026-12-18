"use client";

import { useEffect } from "react";

// Types an element's text out with a block cursor, like the visitor prompt on the home page.
// The typed copy is our own overlay node, so React's text nodes are never touched.
function type(el: HTMLElement) {
  if (el.classList.contains("typing")) return; // dev StrictMode runs effects twice
  const text = el.textContent ?? "";
  const out = document.createElement("span");
  out.className = "type-out";
  out.setAttribute("aria-hidden", "true");
  el.classList.add("typing");
  el.appendChild(out);
  let n = 0;
  const iv = window.setInterval(() => {
    n += Math.max(1, Math.round(text.length / 24));
    out.textContent = text.slice(0, n);
    if (n >= text.length) {
      clearInterval(iv);
      out.remove();
      el.classList.remove("typing");
    }
  }, 28);
}

// Rows on project / work / game pages fade up as they scroll in, with a diff-gutter bar; titles type out.
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll<HTMLElement>("h1.page").forEach(type);
    const rows = [...document.querySelectorAll<HTMLElement>(".row")];
    rows.forEach((r) => r.classList.add("rv-hide"));
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const row = e.target as HTMLElement;
            io.unobserve(row);
            row.style.transitionDelay = `${i * 90}ms`;
            row.classList.add("rv-in");
            const t = row.querySelector<HTMLElement>(".t");
            if (t) window.setTimeout(() => type(t), i * 90);
          });
      },
      { threshold: 0.12 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);
  return null;
}
