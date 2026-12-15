"use client";
import Image from "next/image";
import { useState } from "react";
import { brand } from "@/config/brand";

/**
 * A arte da logo tem margens grandes (1672x941). Mostramos só o trecho útil
 * (1592x520) para que ela apareça em tamanho adequado no cabeçalho.
 * A versão tem letras claras: use SEMPRE sobre fundo escuro.
 */
const CROP = { ratio: 1592 / 520, imgW: 1672 / 1592, left: -40 / 1592, top: -225 / 520 };

export function Logo({ height = 44 }: { height?: number }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="inline-flex items-center gap-2.5 text-paper">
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
      <Image
        src={brand.logo}
        alt={brand.name}
        width={1672}
        height={941}
        priority
        sizes={`${Math.round(width * CROP.imgW)}px`}
        className="absolute max-w-none"
        style={{ width: `${CROP.imgW * 100}%`, height: "auto", left: `${CROP.left * 100}%`, top: `${CROP.top * 100}%` }}
        onError={() => setFailed(true)}
      />
    </span>
  );
}
