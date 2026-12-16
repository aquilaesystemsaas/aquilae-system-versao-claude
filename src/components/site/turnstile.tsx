"use client";

import { useEffect, useRef } from "react";

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => void } } }

/** CAPTCHA do Cloudflare (invisível para a maioria). Só aparece se a chave do site estiver configurada. */
export function Turnstile() {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!key || !box.current) return;
    const render = () => window.turnstile?.render(box.current!, { sitekey: key, language: "pt-br" });
    if (window.turnstile) return render();
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, [key]);
  if (!key) return null;
  return <div ref={box} className="min-h-[65px]" />;
}
