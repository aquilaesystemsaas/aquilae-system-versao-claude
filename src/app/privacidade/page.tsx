import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function Page() {
  return (
    <>
      <div className="relative bg-ink pb-16 pt-36">
        <SiteHeader />
        <h1 className="mx-auto max-w-3xl px-6 font-display text-5xl text-paper">Política de privacidade</h1>
      </div>
      <main className="mx-auto max-w-3xl px-6 py-16 text-muted">
        <p>Este documento está em elaboração e será publicado antes do lançamento. O texto final deve ser revisado por um advogado, incluindo as regras de tratamento de dados da LGPD.</p>
      </main>
      <SiteFooter />
    </>
  );
}
