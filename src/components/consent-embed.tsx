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
      <div className="aspect-video overflow-hidden rounded-3xl bg-black">
        <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${videoId}`} className="h-full w-full" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    );
  }
  return (
    <div className="flex aspect-video flex-col items-center justify-center rounded-3xl bg-soft p-6 text-center">
      <p className="max-w-sm text-[0.9375rem] text-tx2">Este vídeo está no YouTube, que pode usar cookies e coletar dados de quem o abre.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2.5"><button type="button" className="btn btn-sm btn-gold" onClick={() => setLoaded(true)}>Ver o vídeo</button><button type="button" className="btn btn-sm btn-line" onClick={() => saveConsent({ analytics: consent?.analytics ?? false, embeds: true })}>Permitir sempre</button></div>
    </div>
  );
}
