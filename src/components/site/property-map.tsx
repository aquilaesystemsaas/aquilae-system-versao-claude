"use client";

import { useState } from "react";
import { saveConsent } from "@/lib/consent";
import { useConsent } from "@/components/cookie-consent";

export function PropertyMap({ lat, lon, exact, label }: { lat: number; lon: number; exact: boolean; label: string }) {
  const consent = useConsent();
  const [loaded, setLoaded] = useState(false);
  const d = exact ? 0.004 : 0.012;
  const bbox = [lon - d, lat - d, lon + d, lat + d].join("%2C");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${exact ? `&marker=${lat}%2C${lon}` : ""}`;

  return (
    <div>
      {consent?.embeds || loaded ? (
        <iframe title={`Mapa: ${label}`} src={src} loading="lazy" className="h-72 w-full rounded-xl border-0" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-xl bg-stone-100 p-6 text-center">
          <p className="max-w-md text-sm text-stone-800">O mapa é fornecido pelo OpenStreetMap. Ao carregá-lo, o serviço pode coletar dados sobre você.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setLoaded(true)} className="rounded-full bg-[var(--sa)] text-[var(--sa-fg)] px-5 py-2.5 text-sm font-semibold">Carregar mapa</button>
            <button type="button" onClick={() => saveConsent({ analytics: consent?.analytics ?? false, embeds: true })} className="rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-stone-400">Permitir sempre</button>
          </div>
        </div>
      )}
      <p className="mt-2 text-sm text-stone-700">{exact ? "Localização do imóvel." : "Localização aproximada: o endereço exato é informado no atendimento."}</p>
    </div>
  );
}
