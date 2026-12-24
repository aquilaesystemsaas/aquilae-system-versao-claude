"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Pinta a barra do navegador do celular com a mesma cor de fundo da página, no claro e no escuro. */
export function ThemeColor() {
  const path = usePathname();
  useEffect(() => {
    const apply = () => {
      // sites dos corretores têm tom próprio; nas demais páginas vale a cor da faixa do topo
      const own = document.querySelector<HTMLElement>("body .zone");
      const color = own
        ? getComputedStyle(own).backgroundColor
        : getComputedStyle(document.body).getPropertyValue("--c-band").trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", color));
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    window.addEventListener("aq-theme", apply);
    mq.addEventListener("change", apply);
    return () => { window.removeEventListener("aq-theme", apply); mq.removeEventListener("change", apply); };
  }, [path]);
  return null;
}
