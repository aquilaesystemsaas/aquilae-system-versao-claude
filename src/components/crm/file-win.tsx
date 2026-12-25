import type { ReactNode } from "react";
import { City } from "../city";

/** Abertura da ficha: a foto do imóvel que interessa, o que vem a seguir e as ações de sempre. */
export function FileWin({ image, title, text, children }: { image: string | null; title: string; text: string; children: ReactNode }) {
  return (
    <section className="panel overflow-hidden" aria-label={title}>
      <div className="relative flex min-h-[11.25rem] flex-col justify-end overflow-hidden bg-[#131D29] text-white lg:min-h-[13rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="zone-dark absolute inset-0"><City veil="win" calm /></div>}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,13,20,.05)_20%,rgba(8,13,20,.62)_62%,rgba(8,13,20,.88))]" />
        <div className="relative px-5 pb-4 pt-16"><h2 className="text-[1.25rem] font-semibold leading-[1.625rem] tracking-[-0.022em]">{title}</h2><p className="mt-0.5 text-sm text-white/90">{text}</p></div>
      </div>
      <div className="grid auto-cols-fr grid-flow-col gap-1.5 p-2 [&>*]:flex [&>*]:min-h-12 [&>*]:items-center [&>*]:justify-center [&>*]:gap-[clamp(0.25rem,1.8vw,0.5rem)] [&>*]:rounded-[0.8125rem] [&>*]:px-1 [&>*]:text-[clamp(0.8125rem,4vw,1rem)] [&>*]:font-semibold [&>:first-child]:bg-gold [&>:first-child]:text-ink">{children}</div>
    </section>
  );
}
