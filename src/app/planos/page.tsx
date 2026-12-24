import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BrandBackdrop } from "@/components/brand-backdrop";
import { PlansSection } from "@/components/plans-section";

export const metadata: Metadata = { title: "Planos" };

export default function PlanosPage() {
  return (
    <>
      <div className="relative isolate overflow-hidden bg-band pb-24 pt-36">
        <BrandBackdrop wide />
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h1 className="font-display text-5xl text-tx md:text-6xl">Um plano para cada fase da sua carreira</h1>
          <p className="mt-5 text-tx2">Troque de plano ou cancele quando quiser.</p>
        </div>
      </div>
      <main id="conteudo" className="mx-auto max-w-6xl px-6 py-20">
        <PlansSection />
      </main>
      <SiteFooter />
    </>
  );
}
