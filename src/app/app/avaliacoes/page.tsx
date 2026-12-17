import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { propertyTypes } from "@/lib/properties";
import { formatBRL } from "@/lib/utils";
import { whatsappDigits } from "@/lib/site-shared";
import { SubmissionCard, type SubmissionView } from "@/components/submission-card";
import { submissionStatuses, type SubmissionStatus } from "@/lib/submissions";

export const metadata = { title: "Avaliação de imóvel" };
export const dynamic = "force-dynamic";

export default async function ValuationsPage({ searchParams }: { searchParams: Promise<{ situacao?: string }> }) {
  const ws = await getWorkspace();
  const { situacao } = await searchParams;
  const filter = situacao && situacao in submissionStatuses ? (situacao as SubmissionStatus) : null;
  const supabase = await createClient();

  let q = supabase.from("property_submissions").select("*").eq("organization_id", ws.organization.id).order("created_at", { ascending: false }).limit(100);
  if (filter) q = q.eq("status", filter);
  const [{ data: rows }, { data: all }] = await Promise.all([q, supabase.from("property_submissions").select("status")]);
  const counts: Record<string, number> = {};
  (all ?? []).forEach((r) => { counts[r.status] = (counts[r.status] ?? 0) + 1; });

  // fotos ficam em um espaço privado: gera endereços temporários (1 hora)
  const paths = (rows ?? []).flatMap((r) => (r.photo_paths as string[]) ?? []);
  const urlOf = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from("submission-uploads").createSignedUrls(paths, 3600);
    (signed ?? []).forEach((s) => { if (s.path && s.signedUrl) urlOf.set(s.path, s.signedUrl); });
  }

  const items: SubmissionView[] = (rows ?? []).map((r) => {
    const num = whatsappDigits(r.whatsapp ?? r.phone);
    const first = String(r.name).split(" ")[0];
    return {
      id: r.id, name: r.name, phone: r.phone, whatsapp: r.whatsapp, email: r.email,
      property_type: r.property_type, type_label: r.property_type ? propertyTypes[r.property_type] ?? r.property_type : null,
      neighborhood: r.neighborhood, city: r.city, state: r.state, desired_price: r.desired_price, description: r.description,
      status: r.status as SubmissionStatus, broker_notes: r.broker_notes, created_at: r.created_at,
      photos: ((r.photo_paths as string[]) ?? []).map((p) => urlOf.get(p)).filter(Boolean) as string[],
      wa: num ? `https://wa.me/${num}?text=${encodeURIComponent(`Olá, ${first}! Recebi seu pedido de avaliação do imóvel pelo meu site. Podemos conversar?`)}` : null,
      priceLabel: r.desired_price ? formatBRL(Number(r.desired_price)) : null,
    };
  });

  const tabs: { k: SubmissionStatus | null; label: string; n: number }[] = [
    { k: null, label: "Todos", n: (all ?? []).length },
    ...(Object.keys(submissionStatuses) as SubmissionStatus[]).map((k) => ({ k, label: submissionStatuses[k], n: counts[k] ?? 0 })),
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl md:text-4xl">Avaliação de imóvel</h1>
      <p className="mb-6 mt-1 text-muted">Pedidos de proprietários que querem vender pelo seu site. Chame no WhatsApp, acompanhe a situação e anote o que combinou.</p>

      <nav className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Filtrar por situação">
        {tabs.map((t) => (
          <Link key={t.label} href={t.k ? `/app/avaliacoes?situacao=${t.k}` : "/app/avaliacoes"} aria-current={(filter ?? null) === t.k ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm ${(filter ?? null) === t.k ? "bg-gold font-semibold text-ink" : "bg-white ring-1 ring-line hover:ring-gold"}`}>
            {t.label}<span className="text-xs opacity-70">{t.n}</span>
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/50 bg-white p-8 text-center">
          <p className="font-display text-2xl">{filter ? "Nenhum pedido nesta situação" : "Nenhum pedido ainda"}</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Quando um proprietário preencher o formulário “Quero vender meu imóvel” no seu site, o pedido aparece aqui, com as fotos.</p>
          <Link href="/app/site" className="btn btn-dark mt-5">Conferir meu site</Link>
        </div>
      ) : (
        <ul className="space-y-5">{items.map((s) => <SubmissionCard key={s.id} s={s} />)}</ul>
      )}
    </div>
  );
}
