"use client";
import { themeOf, emParts, siteAssetUrl } from "@/lib/site-shared";
import { layoutOf } from "@/lib/site-layouts";
import type { SiteInput } from "@/app/app/site/actions";
import { WhatsAppIcon } from "./icons";

/** Miniatura do topo do site com os dados que estão na tela. As medidas seguem a largura do quadro (cqw). */
export function SitePreview({ v, className = "" }: { v: SiteInput; className?: string }) {
  const t = themeOf({ theme: { preset: v.theme_preset, primary: v.theme_primary, accent: v.theme_accent } });
  const l = layoutOf({ layout: v.layout, header: v.header, tone: v.tone, blocks: v.blocks });
  const hero = l.blocks.find((b) => b.visible && b.type === "hero"), style = hero?.style ?? "full";
  const dark = l.tone === "dark", bg = dark ? "#0F1318" : "#F3F6FA", soft = dark ? "#222B36" : "#DCE4EE", card = dark ? "#171E27" : "#FFFFFF";
  const back = siteAssetUrl(v.hero_image_path), photo = siteAssetUrl(v.broker_photo_path), logo = siteAssetUrl(v.logo_path);
  const name = v.agency_name || v.broker_name || "Seu nome";
  const title = hero?.title || v.tagline || (style === "aquilae" ? "O lugar certo *muda tudo.*" : "Encontre o imóvel certo para você");
  const long = title.replace(/\*/g, "").length > 46; // frase grande: letra menor, para caber inteira
  const sub = [v.broker_name || "Seu nome", v.creci ? `CRECI ${v.creci}` : null].filter(Boolean).join(", ");
  const head = l.header === "light" ? { background: "#fff", color: "#0F172A" } : { background: t.primary, color: t.primaryText };
  const parts = (accent: string) => emParts(title).map((p, i) => <span key={i} style={p.em ? { color: accent } : undefined}>{p.t}</span>);
  const search = <span className="flex gap-[1.4cqw] rounded-[2cqw] p-[1.6cqw] shadow-[0_2cqw_5cqw_-3cqw_rgba(0,0,0,.5)]" style={{ background: card }}><i className="h-[5cqw] flex-1 rounded-[1.1cqw]" style={{ background: soft }} /><i className="h-[5cqw] flex-1 rounded-[1.1cqw]" style={{ background: soft }} /><i className="h-[5cqw] w-[15cqw] rounded-[1.1cqw]" style={{ background: t.accent }} /></span>;
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className={`relative overflow-hidden [container-type:inline-size] ${className}`} style={{ background: bg }} role="img" aria-label="Prévia do topo do seu site">
      <div className="flex h-[9.5cqw] items-center justify-between px-[4.5cqw]" style={head}>
        {logo ? <img src={logo} alt="" className="h-[5.4cqw] w-auto max-w-[34cqw] object-contain" /> : <span className="max-w-[50cqw] truncate text-[3.3cqw] font-semibold leading-none">{name}</span>}
        <span className="flex items-center gap-[1.1cqw] rounded-[1.6cqw] px-[2.4cqw] py-[1.3cqw] text-[2.4cqw] font-semibold leading-none" style={{ background: t.accent, color: t.accentOn }}><WhatsAppIcon size={12} className="!h-[2.8cqw] !w-[2.8cqw]" />WhatsApp</span>
      </div>
      {style === "aquilae" && (
        <>
          <div className="relative flex h-[44cqw] items-end overflow-hidden bg-[#0F1318] pl-[4.5cqw] text-[#EDF1F7]">
            {back && <img src={back} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />}
            <span className="absolute inset-0 bg-[linear-gradient(90deg,#0F1318f0_10%,#0F131866_65%,#0F131899)]" />
            <div className="relative flex-1 self-center pb-[4cqw] pr-[2cqw]"><p className="text-[2.4cqw] leading-[3.4cqw] text-white/75">{sub}</p><p className={`mt-[1.2cqw] font-semibold tracking-[-0.03em] ${long ? "line-clamp-5 text-[4.5cqw] leading-[5cqw]" : "line-clamp-3 text-[6.3cqw] leading-[6.9cqw]"}`}>{parts("#D3C08F")}</p><span className="mt-[2.6cqw] inline-block rounded-[1.6cqw] px-[3cqw] py-[1.7cqw] text-[2.5cqw] font-semibold leading-none" style={{ background: "#CFB677", color: "#0E1620" }}>Ver imóveis</span></div>
            {photo ? (v.photo_cutout ? <img src={photo} alt="" className="relative h-[41cqw] w-[36cqw] object-contain object-bottom" /> : <img src={photo} alt="" className="relative mb-[7cqw] mr-[4.5cqw] h-[31cqw] w-[25cqw] rounded-[2.4cqw] object-cover ring-1 ring-white/15" />) : <span className="relative mb-[7cqw] mr-[4.5cqw] flex h-[31cqw] w-[25cqw] items-center justify-center rounded-[2.4cqw] bg-white/[.07] text-center text-[2.6cqw] leading-[3.6cqw] text-white/70 ring-1 ring-white/15">Sua foto<br />aqui</span>}
          </div>
          <div className="relative z-[1] mx-[7cqw] -mt-[4.2cqw]">{search}</div>
        </>
      )}
      {style === "split" && (
        <div className="grid h-[48cqw] grid-cols-[1.1fr_1fr] items-center gap-[4cqw] px-[4.5cqw]" style={{ background: dark ? "#0F1318" : "#fff", color: dark ? "#EDF1F7" : "#0E1620" }}>
          <div><p className="text-[2.4cqw] font-semibold leading-[3.4cqw]" style={{ color: dark ? t.accent : t.accentText }}>{sub}</p><p className={`mt-[1.2cqw] font-semibold tracking-[-0.03em] ${long ? "line-clamp-6 text-[4.5cqw] leading-[5cqw]" : "line-clamp-4 text-[6cqw] leading-[6.6cqw]"}`}>{parts(dark ? t.accent : t.accentText)}</p></div>
          {back || photo ? <img src={(back || photo)!} alt="" className="h-[36cqw] w-full rounded-[3cqw] object-cover object-top" /> : <span className="flex h-[36cqw] items-center justify-center rounded-[3cqw] text-[2.6cqw]" style={{ background: soft }}>Sua foto aqui</span>}
        </div>
      )}
      {(style === "full" || style === "compact") && (
        <div className={`relative flex flex-col justify-center overflow-hidden px-[4.5cqw] ${style === "full" ? "h-[48cqw]" : "h-[31cqw]"}`} style={{ background: t.primary, color: t.primaryText }}>
          {back && <img src={back} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
          <p className={`relative line-clamp-3 font-semibold tracking-[-0.03em] ${style === "full" && !long ? "text-[6.3cqw] leading-[6.9cqw]" : "text-[4.8cqw] leading-[5.4cqw]"}`}>{parts(t.accent)}</p><p className="relative mt-[1.2cqw] text-[2.6cqw] leading-[3.6cqw] opacity-85">{sub}</p>
          <div className={`relative ${style === "full" ? "mt-[4.5cqw]" : "mt-[2.6cqw]"}`}>{search}</div>
        </div>
      )}
      <div className="grid grid-cols-3 gap-[2.6cqw] px-[4.5cqw] pt-[4.6cqw]">{[0, 1, 2].map((i) => <span key={i} className="block"><i className="block h-[17cqw] rounded-[2cqw]" style={{ background: soft }} /><i className="mt-[1.6cqw] block h-[1.7cqw] w-3/4 rounded-full" style={{ background: soft }} /><i className="mt-[1.1cqw] block h-[1.7cqw] w-1/2 rounded-full" style={{ background: t.accent, opacity: 0.75 }} /></span>)}</div>
    </div>
  );
}
