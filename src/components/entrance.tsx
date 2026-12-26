"use client";
import { useEffect, useRef } from "react";
import { BrandBackdrop } from "./brand-backdrop";
import { Logo } from "./logo";
import "./entrance.css";

/**
 * A chegada ao painel logo depois do login: o "A" sai da logo, a tela entra pelo olho da águia,
 * passa por cima da cidade e o painel sobe por cima dela. Os tempos estão em entrance.css.
 * Aparece só quando a pessoa acabou de entrar (cookie aq_entra, ver last-login.ts). Um toque pula.
 */
export function Entrance({ onEnd }: { onEnd: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    document.cookie = "aq_entra=; path=/; max-age=0; samesite=lax";
    const done = () => end.current();
    const run = el.current?.getAnimations()[0];
    // sem animação nenhuma: a pessoa pede menos movimento ou deixou o fundo parado
    if (!run) { done(); return; }
    run.finished.then(done, () => {});
    window.addEventListener("keydown", done, { once: true });
    return () => window.removeEventListener("keydown", done);
  }, []);
  return (
    <div ref={el} className="voo auth" aria-hidden="true" onPointerDown={() => end.current()}>
      <i className="voo-s" />
      <div className="voo-f">
        <div className="absolute inset-0 lg:hidden"><BrandBackdrop /></div>
        <div className="absolute inset-y-0 left-0 hidden w-[45%] overflow-hidden border-r border-hair lg:block"><BrandBackdrop mark="center" corners="bottom" /></div>
      </div>
      <div className="voo-l"><span className="block lg:hidden"><Logo height={68} eager /></span><span className="hidden lg:block"><Logo height={64} eager /></span></div>
      {/* a placa lisa em volta do emblema; a pupila é o buraco por onde se entra */}
      <svg className="voo-p" viewBox="122.8 -204 1000 1000"><path d="M122.8 -204h1000v1000h-1000ZM625.5 304.8C613.7 302.2 601 291.8 601 284.8C601 281.8 611 283.4 624.2 288.6C626.7 289.6 630.8 291.1 633.2 291.9C638.1 293.6 645.2 296.9 646.3 298C650.3 302 635.3 307 625.5 304.8Z" /></svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="voo-z"><img src="/entrada/aguia.svg" alt="" decoding="sync" /></div>
    </div>
  );
}
