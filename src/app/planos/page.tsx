import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PlansSection } from "@/components/plans-section";

export const metadata: Metadata = { title: "Planos" };

export default function PlanosPage() {
  return (
    <>
      <div className="relative bg-ink pb-24 pt-36">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h1 className="font-display text-5xl text-paper md:text-6xl">Um plano para cada fase da sua carreira</h1>
          <p className="mt-5 text-paper/70">Comece com teste gratuito. Troque de plano ou cancele quando quiser.</p>
        </div>
      </div>
      <main className="mx-auto max-w-6xl px-6 py-20">
        <PlansSection />
      </main>
      <SiteFooter />
    </>
  );
}
