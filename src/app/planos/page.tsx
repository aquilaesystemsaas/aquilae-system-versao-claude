import type { Metadata } from "next";
import { AutoScroll } from "@/components/auto-scroll";
import { BrandBackdrop } from "@/components/brand-backdrop";
import { City } from "@/components/city";
import { PlansSection } from "@/components/plans-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Planos", description: "Escolha o plano da Aquilae que cabe no seu momento." };

export default function PlanosPage() {
  return (
    <>
      <AutoScroll />
      <div className="relative isolate overflow-hidden bg-band text-tx">
        <City veil="page" /><BrandBackdrop wide mark="none" corners="top" />
        <SiteHeader />
        <main id="conteudo" className="pg !pt-28 md:!pt-40">
          <h1 className="pg-h md:text-center">Um plano para cada fase da sua carreira</h1>
          <p className="mb-8 mt-3 text-lg leading-7 text-tx2 md:mb-10 md:text-center">Troque de plano ou cancele quando quiser.</p>
          <h2 className="sr-only">Planos e valores</h2>
          <PlansSection />
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
