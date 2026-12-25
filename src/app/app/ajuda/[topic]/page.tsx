import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { helpTopics, topicBySlug } from "@/lib/help";
import { ArrowRightIcon } from "@/components/icons";
import { SupportButton } from "@/components/support-button";
import { PageHead } from "@/components/ui/page";

export function generateStaticParams() {
  return helpTopics.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const t = topicBySlug((await params).topic);
  return { title: t ? `Ajuda: ${t.title}` : "Ajuda" };
}

export default async function HelpTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const t = topicBySlug((await params).topic);
  if (!t) notFound();
  const next = helpTopics[(helpTopics.indexOf(t) + 1) % helpTopics.length];
  return (
    <div className="narrow">
      <PageHead back={{ href: "/app/ajuda", label: "Ajuda" }} title={t.title} note={t.summary} />
      <ol className="space-y-5">
        {t.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3.5"><span className="avatar h-8 w-8 text-sm" aria-hidden="true">{i + 1}</span><p className="pt-1 text-base leading-6">{s}</p></li>
        ))}
      </ol>
      {t.tips.length > 0 && <section className="mt-8 rounded-[1.375rem] bg-soft p-5" aria-label="Bom saber"><h2 className="text-lg">Bom saber</h2><ul className="mt-2 space-y-2 text-tx2">{t.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul></section>}
      {(t.path !== "/app" || t.slug === "primeiros-passos") && <Link href={t.path} className="btn btn-gold mt-7 w-full sm:w-auto">Abrir {t.slug === "primeiros-passos" ? "o Início" : t.title}</Link>}
      <section className="mt-9 border-t border-line pt-6" aria-labelledby="suporte">
        <h2 id="suporte" className="text-lg">Ainda com dúvida?</h2>
        <p className="mb-4 mt-1 text-tx2">Chame o suporte. A mensagem já vai com o assunto “{t.title}”.</p>
        <SupportButton topic={t.title} className="btn btn-line" />
      </section>
      <Link href={`/app/ajuda/${next.slug}`} className="set-r mt-6 border-t border-line"><span className="text-tx2" aria-hidden="true"><ArrowRightIcon size={20} /></span><span><small>Próximo assunto</small><strong>{next.title}</strong></span></Link>
    </div>
  );
}
