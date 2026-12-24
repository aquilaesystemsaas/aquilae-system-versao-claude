"use client";

import { useState } from "react";
import { saveConsent } from "@/lib/consent";
import { useConsent } from "./cookie-consent";

/** Vídeo do YouTube só carrega com consentimento ou depois de um clique explícito. */
export function YouTubeEmbed({ videoId, title }: { videoId: string; title: string }) {
  const consent = useConsent();
  const [loaded, setLoaded] = useState(false);

  if (consent?.embeds || loaded) {
    return (
      <div className="aspect-video overflow-hidden rounded-xl bg-black">
        <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${videoId}`} className="h-full w-full" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    );
  }
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-line bg-slate-50 p-6 text-center">
      <p className="max-w-md text-sm text-muted">Este vídeo é hospedado no YouTube. Ao carregá-lo, o YouTube pode usar cookies e coletar dados sobre você.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-gold" onClick={() => setLoaded(true)}>Carregar vídeo</button>
        <button type="button" className="btn btn-ghost-dark" onClick={() => saveConsent({ analytics: consent?.analytics ?? false, embeds: true })}>Permitir sempre</button>
      </div>
    </div>
  );
}
