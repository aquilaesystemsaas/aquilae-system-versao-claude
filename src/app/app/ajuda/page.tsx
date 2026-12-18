import type { Metadata } from "next";
import Link from "next/link";
import { helpTopics } from "@/lib/help";
import { SupportButton } from "@/components/support-button";

export const metadata: Metadata = { title: "Ajuda" };

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl md:text-4xl">Ajuda</h1>
      <p className="mt-2 max-w-2xl text-muted">Escolha o assunto para ver o passo a passo. Em qualquer tela do painel, o botão “?” abre a explicação daquela tela.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {helpTopics.map((t) => (
          <li key={t.slug}>
            <Link href={`/app/ajuda/${t.slug}`} className="lift block h-full rounded-2xl border border-line bg-white p-5">
              <h2 className="font-display text-xl">{t.title}</h2>
              <p className="mt-1.5 text-sm text-muted">{t.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 rounded-2xl border border-line bg-white p-6 md:p-8" aria-labelledby="suporte">
        <h2 id="suporte" className="font-display text-2xl">Ainda ficou com dúvida?</h2>
        <p className="mt-2 max-w-xl text-muted">Fale com a nossa equipe. Conte o que você estava tentando fazer e em qual tela.</p>
        <div className="mt-5"><SupportButton /></div>
      </section>
    </div>
  );
}
