"use client";
import { useEffect } from "react";

/** Faz os elementos marcados com data-reveal aparecerem suavemente ao entrar na tela. */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.remove("reveal-init");
          el.classList.add("reveal-in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const el of els) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue; // já visível: não anima
      el.classList.add("reveal-init");
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return null;
}
