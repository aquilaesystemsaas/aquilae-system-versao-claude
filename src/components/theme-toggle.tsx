"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SmartphoneIcon, SunIcon } from "./icons";

type Theme = "light" | "dark" | "auto";

/** Troca o tema com uma passagem suave da tela inteira. "auto" segue o aparelho. */
function applyTheme(next: Theme) {
  const root = document.documentElement;
  const set = () => {
    if (next === "auto") delete root.dataset.theme; else root.dataset.theme = next;
    try { if (next === "auto") localStorage.removeItem("theme"); else localStorage.setItem("theme", next); } catch { /* sem armazenamento: vale só nesta visita */ }
    window.dispatchEvent(new Event("aq-theme"));
  };
  const d = document as Document & { startViewTransition?: (f: () => void) => unknown };
  if (d.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) d.startViewTransition(set);
  else { root.classList.add("theme-fade"); window.setTimeout(() => root.classList.remove("theme-fade"), 450); set(); }
}

function useTheme() {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => {
      const t = document.documentElement.dataset.theme as "light" | "dark" | undefined;
      setTheme(t ?? "auto");
      setDark(t ? t === "dark" : !window.matchMedia("(prefers-color-scheme: light)").matches);
    };
    read();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    window.addEventListener("aq-theme", read); mq.addEventListener("change", read);
    return () => { window.removeEventListener("aq-theme", read); mq.removeEventListener("change", read); };
  }, []);
  return { theme, dark };
}

/** Um botão só: alterna entre claro e escuro. */
export function ThemeToggle({ className = "", short = false }: { className?: string; short?: boolean }) {
  const { theme, dark } = useTheme();
  const label = theme === null ? "Aparência" : dark ? "Modo claro" : "Modo escuro";
  return (
    <button type="button" onClick={() => applyTheme(dark ? "light" : "dark")} className={className} aria-label={short ? label : undefined} title={short ? label : undefined}>
      {dark ? <SunIcon size={short ? 21 : 18} /> : <MoonIcon size={short ? 21 : 18} />}{!short && label}
    </button>
  );
}

/** As três opções lado a lado: claro, escuro ou igual ao aparelho. */
export function ThemeSegment({ className = "" }: { className?: string }) {
  const { theme } = useTheme();
  const opts = [["light", "Claro", SunIcon], ["dark", "Escuro", MoonIcon], ["auto", "Automático", SmartphoneIcon]] as const;
  return (
    <div className={`seg ${className}`} style={{ gridTemplateColumns: "1fr 1.05fr 1.3fr", gridAutoFlow: "row" }} role="group" aria-label="Aparência">
      {opts.map(([k, l, Icon]) => <button key={k} type="button" aria-pressed={theme === k} onClick={() => applyTheme(k)}><Icon size={18} />{l}</button>)}
    </div>
  );
}
