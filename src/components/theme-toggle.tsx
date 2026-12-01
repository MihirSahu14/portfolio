"use client";

// Initial theme is set by the inline script in layout.tsx; the label swaps via CSS on [data-theme].
export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  return (
    <button type="button" className="toggle" onClick={toggleTheme} aria-label="Toggle color theme">
      <span className="when-dark">[ light ]</span>
      <span className="when-light">[ dark ]</span>
    </button>
  );
}
