"use client";

import { useEffect } from "react";

// ASCII only: JetBrains Mono has these, so the scrambled text is exactly as wide as the real text
const GLYPHS = "01ABCDEFXZ<>/\\|{}[]=+*#%&@$";

// Overlays scrambled glyphs on an element and resolves them left to right into its real text.
// The overlay is our own node, so React's text nodes are never touched.
function decode(el: HTMLElement) {
  if (el.classList.contains("mx-decoding")) return; // dev StrictMode runs effects twice
  const text = el.textContent ?? "";
  const scr = document.createElement("span");
  scr.className = "mx-scr";
  scr.setAttribute("aria-hidden", "true");
  el.classList.add("mx-decoding");
  el.appendChild(scr);
  let f = 0;
  const iv = window.setInterval(() => {
    f += Math.max(1, text.length / 18);
    scr.textContent = [...text]
      .map((ch, i) => (i < f || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join("");
    if (f >= text.length) {
      clearInterval(iv);
      scr.remove();
      el.classList.remove("mx-decoding");
    }
  }, 35);
}

// Project / work / game rows fade up with a green scanline as they scroll in; titles decode.
export function MatrixReveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll<HTMLElement>("h1.page").forEach(decode);
    const rows = [...document.querySelectorAll<HTMLElement>(".row")];
    rows.forEach((r) => r.classList.add("mx-hide"));
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const row = e.target as HTMLElement;
            io.unobserve(row);
            row.style.transitionDelay = `${i * 90}ms`;
            row.classList.add("mx-in");
            const t = row.querySelector<HTMLElement>(".t");
            if (t) window.setTimeout(() => decode(t), i * 90);
          });
      },
      { threshold: 0.12 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);
  return null;
}
