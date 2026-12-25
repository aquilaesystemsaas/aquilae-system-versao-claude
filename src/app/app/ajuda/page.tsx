import type { Metadata } from "next";
import Link from "next/link";
import { BellIcon, ChevronRightIcon, HelpIcon, SmartphoneIcon } from "@/components/icons";
import { items, type NavKey } from "@/components/shell/nav";
import { SupportButton } from "@/components/support-button";
import { PageHead } from "@/components/ui/page";
import { topicBySlug } from "@/lib/help";

export const metadata: Metadata = { title: "Ajuda" };

const parts: [string, string[]][] = [
  ["Para começar", ["primeiros-passos", "celular-e-aparencia"]],
  ["Dia a dia", ["leads", "agenda", "contatos", "notificacoes"]],
  ["Carteira", ["imoveis", "negociacoes", "alugueis", "avaliacoes"]],
  ["Divulgação e conta", ["meu-site", "relatorios", "configuracoes"]],
];
const nav: Record<string, NavKey> = { leads: "leads", agenda: "agenda", contatos: "contacts", imoveis: "properties", negociacoes: "deals", alugueis: "rentals", avaliacoes: "valuations", "meu-site": "site", relatorios: "reports", configuracoes: "settings" };

export default function HelpPage() {
  return (
    <div className="narrow">
      <PageHead title="Ajuda" note="Toque no assunto para ver o passo a passo." />
      {parts.map(([title, slugs], i) => (
        <section key={title} aria-label={title}>
          <h2 className={`grp !pb-2.5 ${i ? "!pt-8" : "!pt-1"}`}>{title}</h2>
          <div className="panel set">
            {slugs.map((g) => { const t = topicBySlug(g); if (!t) return null; const Icon = nav[g] ? items[nav[g]].Icon : g === "primeiros-passos" ? HelpIcon : g === "notificacoes" ? BellIcon : SmartphoneIcon; return <Link key={g} href={`/app/ajuda/${g}`} className="set-r"><Icon size={22} /><span><strong>{t.title}</strong><small>{t.summary}</small></span><span className="v"><ChevronRightIcon size={20} /></span></Link>; })}
          </div>
        </section>
      ))}
      <section className="mt-8 rounded-[1.375rem] bg-soft p-5" aria-labelledby="suporte">
        <h2 id="suporte" className="text-lg">Não achou?</h2>
        <p className="mb-4 mt-1 text-tx2">Conte o que você estava tentando fazer e em qual tela.</p>
        <SupportButton />
      </section>
    </div>
  );
}
