"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { CONSENT_EVENT, OPEN_EVENT, openCookieSettings, readConsent, saveConsent, type Consent } from "@/lib/consent";

export function useConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  useEffect(() => {
    setConsent(readConsent());
    const on = (e: Event) => setConsent((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, []);
  return consent;
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className ?? "font-semibold underline underline-offset-4"}>
      Preferências de cookies
    </button>
  );
}

export function CookieConsent() {
  const consent = useConsent();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [embeds, setEmbeds] = useState(false);
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = readConsent();
    setReady(true);
    if (!c) setOpen(true);
    const reopen = () => {
      const cur = readConsent();
      setAnalytics(cur?.analytics ?? false);
      setEmbeds(cur?.embeds ?? false);
      setCustom(true);
      setOpen(true);
      setTimeout(() => region.current?.focus(), 0);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  function choose(a: boolean, e: boolean) {
    saveConsent({ analytics: a, embeds: e });
    setOpen(false);
    setCustom(false);
  }

  if (!ready) return null;
  return (
    <>
      {consent?.analytics && <Analytics />}
      {open && (
        <div ref={region} tabIndex={-1} role="region" aria-label="Aviso de cookies" className="fixed inset-x-3 bottom-[calc(.75rem+env(safe-area-inset-bottom))] z-[60] mx-auto max-h-[85dvh] max-w-[34rem] overflow-y-auto rounded-3xl bg-raise p-5 text-[0.9375rem] leading-6 text-tx shadow-[0_0_0_1px_var(--c-line),var(--sh-pop)] outline-none lg:left-6 lg:right-auto lg:mx-0">
          <p className="text-[1.0625rem] font-semibold tracking-[-0.016em]">Cookies</p>
          <p className="mt-1 text-tx2">Usamos os necessários para o site funcionar. Com a sua permissão, também os de estatística e os de vídeos e mapas. <Link href="/cookies" className="font-semibold text-tx underline underline-offset-4">Saiba mais</Link></p>
          {custom && (
            <div className="mt-4 space-y-3.5 border-t border-line pt-4">
              {([["Necessários", "Entrada na conta e segurança", true, null], ["Estatística", "Ajuda a entender como o site é usado", analytics, setAnalytics], ["Vídeos e mapas", "YouTube e OpenStreetMap", embeds, setEmbeds]] as const).map(([t, h, on, fn]) => (
                <div key={t} className="flex items-center justify-between gap-4"><div><p className="font-semibold">{t}</p><p className="hint">{h}</p></div><button type="button" role="switch" aria-checked={on} aria-label={t} disabled={!fn} className="switch" onClick={() => fn?.(!on)}><span /></button></div>
              ))}
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {custom ? <button type="button" className="btn btn-sm btn-gold col-span-2" onClick={() => choose(analytics, embeds)}>Salvar escolha</button>
              : <><button type="button" className="btn btn-sm btn-line" onClick={() => choose(false, false)}>Só os necessários</button><button type="button" className="btn btn-sm btn-line" onClick={() => choose(true, true)}>Aceitar todos</button><button type="button" className="col-span-2 min-h-10 text-sm font-semibold text-tx2" onClick={() => setCustom(true)}>Escolher um por um</button></>}
          </div>
        </div>
      )}
    </>
  );
}
