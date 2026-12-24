"use client";
import { useEffect, useRef } from "react";

/** Número que sobe até o valor quando a tela abre. Sem JavaScript ou com movimento reduzido, mostra o valor direto. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dur = 700;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); el.textContent = String(value); };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}
