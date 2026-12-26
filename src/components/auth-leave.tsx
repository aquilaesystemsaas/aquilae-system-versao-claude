"use client";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Fica na tela de entrada. Baixa antes as imagens que a chegada ao painel usa, para ela não engasgar,
 * e faz o formulário sumir aos poucos quando o login dá certo.
 */
export function AuthLeave() {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const css = getComputedStyle(document.body);
      const files = ["--city-map", "--city-aguia"].map((v) => css.getPropertyValue(v).match(/url\(["']?([^"')]+)/)?.[1]);
      for (const f of ["/entrada/aguia.svg", ...files]) if (f) new Image().src = f;
    }, 700);
    return () => clearTimeout(t);
  }, []);
  useLayoutEffect(() => {
    const page = mark.current?.closest<HTMLElement>(".auth");
    // na saída a tela ainda está inteira: uma cópia dela se desfaz por cima da animação
    return () => {
      if (!page || !document.cookie.includes("aq_entra=1") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ghost = page.cloneNode(true) as HTMLElement;
      const typed = page.querySelectorAll("input"), copy = ghost.querySelectorAll("input");
      typed.forEach((f, i) => { if (f.type !== "hidden") copy[i].value = f.type === "password" ? "•".repeat(f.value.length) : f.value; });
      ghost.classList.add("voo-ghost");
      ghost.style.top = `${-window.scrollY}px`;
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      document.body.append(ghost);
      setTimeout(() => ghost.remove(), 400);
    };
  }, []);
  return <span ref={mark} hidden />;
}
