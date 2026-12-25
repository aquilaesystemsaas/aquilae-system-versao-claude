"use client";

import { useState } from "react";
import { saveConsent } from "@/lib/consent";
import { useConsent } from "@/components/cookie-consent";
import { MapPinIcon } from "@/components/icons";

export function PropertyMap({ lat, lon, exact, label }: { lat: number; lon: number; exact: boolean; label: string }) {
  const consent = useConsent();
  const [loaded, setLoaded] = useState(false);
  const d = exact ? 0.004 : 0.012;
  const bbox = [lon - d, lat - d, lon + d, lat + d].join("%2C");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${exact ? `&marker=${lat}%2C${lon}` : ""}`;

  return (
    <div>
      {consent?.embeds || loaded ? <iframe title={`Mapa: ${label}`} src={src} loading="lazy" className="h-72 w-full rounded-3xl border-0" referrerPolicy="strict-origin-when-cross-origin" /> : (
        <div className="flex min-h-[15rem] flex-col items-center justify-center rounded-3xl bg-soft p-6 text-center">
          <MapPinIcon size={28} className="text-muted" />
          <p className="mt-3 max-w-sm text-[0.9375rem] text-tx2">O mapa vem do OpenStreetMap, que pode coletar dados de quem o abre.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5"><button type="button" onClick={() => setLoaded(true)} className="btn btn-sm st-btn">Ver o mapa</button><button type="button" onClick={() => saveConsent({ analytics: consent?.analytics ?? false, embeds: true })} className="btn btn-sm btn-line">Permitir sempre</button></div>
        </div>
      )}
      <p className="mt-2.5 text-[0.9375rem] text-tx2">{exact ? "Localização do imóvel." : "Localização aproximada. O endereço exato é informado no atendimento."}</p>
    </div>
  );
}
