import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";
import { BrandBackdrop } from "./brand-backdrop";
import { SiteFooter } from "./site-footer";
import { LEGAL_DATE_LABEL } from "@/config/company";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="relative isolate overflow-hidden bg-band pb-16 pt-36">
        <BrandBackdrop wide corners="top" />
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6">
          <h1 className="font-display text-4xl text-tx md:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-tx2">Última atualização: {LEGAL_DATE_LABEL}</p>
        </div>
      </div>
      <main id="conteudo" className="mx-auto max-w-3xl space-y-5 px-6 py-14 leading-relaxed text-[color:var(--c-t1)]">{children}</main>
      <SiteFooter />
    </>
  );
}

export const H2 = ({ children }: { children: ReactNode }) => <h2 className="pt-6 font-display text-2xl text-ink">{children}</h2>;
export const UL = ({ items }: { items: ReactNode[] }) => (
  <ul className="list-disc space-y-1.5 pl-6">{items.map((i, n) => <li key={n}>{i}</li>)}</ul>
);
