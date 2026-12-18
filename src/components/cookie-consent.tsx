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
    <button type="button" onClick={openCookieSettings} className={className ?? "font-medium text-gold-dark underline"}>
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
        <div ref={region} tabIndex={-1} role="region" aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[60] max-h-[85vh] overflow-y-auto mx-auto max-w-3xl rounded-2xl zone-dark bg-ink p-5 text-paper shadow-2xl ring-1 ring-white/15 outline-none md:p-6">
          <p className="font-semibold">Sua privacidade</p>
          <p className="mt-2 text-sm text-paper/80">
            Usamos cookies essenciais para o site funcionar. Com a sua permissão, também usamos cookies de estatística e de conteúdo de terceiros (como vídeos do YouTube).
            Veja a <Link href="/cookies" className="underline hover:text-gold-light">Política de cookies</Link> e a <Link href="/privacidade" className="underline hover:text-gold-light">Política de privacidade</Link>.
          </p>

          {custom && (
            <fieldset className="mt-4 space-y-3 text-sm">
              <legend className="sr-only">Escolha as categorias de cookies</legend>
              <label className="flex items-start gap-3 opacity-80"><input type="checkbox" checked disabled className="mt-1 h-4 w-4 accent-[#7BA3CC]" /><span><strong>Essenciais</strong> — sempre ativos; necessários para login e segurança.</span></label>
              <label className="flex items-start gap-3"><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 h-4 w-4 accent-[#7BA3CC]" /><span><strong>Estatísticas</strong> — nos ajudam a entender como o site é usado.</span></label>
              <label className="flex items-start gap-3"><input type="checkbox" checked={embeds} onChange={(e) => setEmbeds(e.target.checked)} className="mt-1 h-4 w-4 accent-[#7BA3CC]" /><span><strong>Conteúdo de terceiros</strong> — vídeos e mapas de outros serviços.</span></label>
            </fieldset>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn btn-gold" onClick={() => choose(true, true)}>Aceitar todos</button>
            <button type="button" className="btn btn-ghost-light" onClick={() => choose(false, false)}>Recusar não essenciais</button>
            {custom
              ? <button type="button" className="btn btn-ghost-light" onClick={() => choose(analytics, embeds)}>Salvar minhas escolhas</button>
              : <button type="button" className="btn btn-ghost-light" onClick={() => setCustom(true)}>Personalizar</button>}
          </div>
        </div>
      )}
    </>
  );
}
