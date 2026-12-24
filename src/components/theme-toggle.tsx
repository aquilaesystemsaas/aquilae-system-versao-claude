"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Alterna entre modo claro e escuro. Lembra a escolha neste aparelho. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const saved = document.documentElement.dataset.theme as Theme | undefined;
    setTheme(saved ?? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    const root = document.documentElement;
    root.classList.add("theme-fade");
    window.setTimeout(() => root.classList.remove("theme-fade"), 450);
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* sem armazenamento: vale só nesta visita */ }
    setTheme(next);
    window.dispatchEvent(new Event("aq-theme"));
  }

  const toLight = theme === "dark";
  return (
    <button type="button" onClick={toggle} className={className}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {toLight ? <path d="M12 4V2m0 20v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4M5.6 18.4l-1.4 1.4m15.6-15.6-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /> : <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />}
      </svg>
      {theme === null ? "Aparência" : toLight ? "Modo claro" : "Modo escuro"}
    </button>
  );
}
