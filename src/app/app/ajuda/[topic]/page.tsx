import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { helpTopics, topicBySlug } from "@/lib/help";
import { SupportButton } from "@/components/support-button";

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
  const others = helpTopics.filter((o) => o.slug !== t.slug);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/ajuda" className="text-sm text-muted underline underline-offset-4 hover:text-ink">← Todos os assuntos</Link>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">{t.title}</h1>
      <p className="mt-2 text-muted">{t.summary}</p>

      <h2 className="mt-8 font-display text-2xl">Passo a passo</h2>
      <ol className="mt-4 space-y-3">
        {t.steps.map((s, i) => (
          <li key={i} className="flex gap-4 rounded-2xl border border-line bg-white p-4">
            <span className="w-5 shrink-0 font-display text-xl text-gold-dark" aria-hidden="true">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      {t.tips.length > 0 && (
        <>
          <h2 className="mt-8 font-display text-2xl">Dicas</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
            {t.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {t.path !== "/app" || t.slug === "primeiros-passos" ? <Link href={t.path} className="btn btn-dark">Ir para {t.slug === "primeiros-passos" ? "o Início" : t.title}</Link> : null}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-white p-6" aria-labelledby="suporte">
        <h2 id="suporte" className="font-display text-xl">Ainda não resolveu?</h2>
        <p className="mt-1.5 text-muted">Chame o suporte. Já avisamos que sua dúvida é sobre “{t.title}”.</p>
        <div className="mt-4"><SupportButton topic={t.title} /></div>
      </section>

      <p className="mt-8 text-sm text-muted">Outros assuntos: {others.map((o, i) => (<span key={o.slug}>{i > 0 && " · "}<Link href={`/app/ajuda/${o.slug}`} className="underline underline-offset-4 hover:text-ink">{o.title}</Link></span>))}</p>
    </div>
  );
}
