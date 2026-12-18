"use client";
import { useEffect } from "react";

/**
 * Faz os carrosséis marcados com data-autoscroll avançarem sozinhos, um cartão por vez, devagar.
 * Ao chegar no fim, voltam ao começo. Param quando a pessoa encosta e só andam quando estão visíveis.
 * Só age onde há de fato o que deslizar (celular); no computador não faz nada.
 */
export function AutoScroll({ interval = 4500 }: { interval?: number }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const pausedUntil = new WeakMap<Element, number>();
    const visible = new Set<Element>();
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))),
      { threshold: 0.6 },
    );
    const pause = (e: Event) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-autoscroll]");
      if (el) pausedUntil.set(el, Date.now() + 10000);
    };
    const evs = ["touchstart", "pointerdown", "wheel"] as const;
    evs.forEach((n) => document.addEventListener(n, pause, { passive: true }));

    const tick = () => {
      if (document.hidden) return;
      document.querySelectorAll<HTMLElement>("[data-autoscroll]").forEach((el) => {
        if (!seen.has(el)) { seen.add(el); io.observe(el); }
        if (!visible.has(el) || el.scrollWidth <= el.clientWidth + 4) return;
        if ((pausedUntil.get(el) ?? 0) > Date.now()) return;
        const kids = Array.from(el.children) as HTMLElement[];
        if (kids.length < 2) return;
        const max = el.scrollWidth - el.clientWidth;
        if (el.scrollLeft >= max - 4) { el.scrollTo({ left: 0, behavior: "smooth" }); return; }
        const base = kids[0].offsetLeft;
        const next = kids.find((k) => k.offsetLeft - base > el.scrollLeft + 8);
        el.scrollTo({ left: next ? Math.min(next.offsetLeft - base, max) : max, behavior: "smooth" });
      });
    };
    const id = window.setInterval(tick, interval);
    return () => {
      window.clearInterval(id);
      io.disconnect();
      evs.forEach((n) => document.removeEventListener(n, pause));
    };
  }, [interval]);
  return null;
}
