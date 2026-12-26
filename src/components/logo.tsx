"use client";
import Image from "next/image";
import { useState } from "react";
import { brand } from "@/config/brand";

/**
 * A arte da logo tem margens grandes (1672x941). Mostramos só o trecho útil
 * (1592x520) para que ela apareça em tamanho adequado no cabeçalho.
 * Há duas versões (letra clara e letra escura); o CSS mostra a que combina com o modo da área.
 */
const CROP = { ratio: 1592 / 520, imgW: 1672 / 1592, left: -40 / 1592, top: -225 / 520 };

/** `eager`: aparece no primeiro quadro, sem esperar (usado na animação de entrada). */
export function Logo({ height = 44, eager = false }: { height?: number; eager?: boolean }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="inline-flex items-center gap-2.5 text-tx">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
          <path d="M13 2 24 23H17.6L13 13.6 8.4 23H2L13 2Z" stroke="#B58B43" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="13" cy="19" r="1.7" fill="#EACB89" />
        </svg>
        <span className="font-display text-2xl leading-none tracking-wide">Aquilae</span>
      </span>
    );
  }

  const width = Math.round(height * CROP.ratio);
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ height, width }}>
      {([[brand.logo, "var(--logo-dark)"], [brand.logoLight, "var(--logo-light)"]] as const).map(([src, display]) => (
        <Image
          key={src}
          src={src}
          alt={brand.name}
          width={1672}
          height={941}
          sizes={`${Math.round(width * CROP.imgW)}px`}
          loading={eager ? "eager" : undefined}
          decoding={eager ? "sync" : undefined}
          className="absolute max-w-none"
          style={{ display, width: `${CROP.imgW * 100}%`, height: "auto", left: `${CROP.left * 100}%`, top: `${CROP.top * 100}%` }}
          onError={() => setFailed(true)}
        />
      ))}
    </span>
  );
}
