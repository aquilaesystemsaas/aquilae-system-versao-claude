import type { ReactNode } from "react";
import { LEGAL_DATE_LABEL } from "@/config/company";
import { BrandBackdrop } from "./brand-backdrop";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function LegalPage({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <>
      <div className="relative isolate overflow-hidden bg-band pb-10 pt-28 text-tx md:pb-14 md:pt-40">
        <BrandBackdrop wide corners="top" />
        <SiteHeader />
        <div className="mx-auto max-w-[44rem] px-5 md:px-6"><h1 className="pg-h">{title}</h1><p className="mt-2 text-tx2">{note ?? `Última atualização: ${LEGAL_DATE_LABEL}`}</p></div>
      </div>
      <main id="conteudo" className="mx-auto max-w-[44rem] space-y-5 border-t border-hair px-5 pb-20 pt-9 leading-7 text-[color:var(--c-t1)] md:px-6 md:pb-28 [&_a]:underline-offset-4">{children}</main>
      <SiteFooter />
    </>
  );
}

export const H2 = ({ children }: { children: ReactNode }) => <h2 className="pt-6 text-[1.375rem] font-semibold leading-7 tracking-[-0.026em] text-tx">{children}</h2>;
export const UL = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-2 pl-5 marker:text-[color:var(--c-goldline)]">{items.map((i, n) => <li key={n}>{i}</li>)}</ul>;
