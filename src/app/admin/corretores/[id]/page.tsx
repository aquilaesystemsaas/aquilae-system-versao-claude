import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { can, orgStatusLabels, requireAdmin, subStatusLabels } from "@/lib/admin";
import { OrgStatusControl, SubscriptionControl } from "@/components/admin-controls";

export const metadata: Metadata = { title: "Corretor" };

type Detail = {
  org: { id: string; name: string; slug: string; status: string; created_at: string; phone: string | null; email: string | null; creci: string | null };
  owner: { name: string | null; email: string | null; phone: string | null; created_at: string | null };
  subscription: { status: string; billing_interval: string; trial_ends_at: string | null; current_period_end: string | null; plan_code: string | null; plan_name: string | null } | null;
  site: { slug: string; is_published: boolean } | null;
  counts: { properties: number; properties_published: number; leads: number; contacts: number; deals: number; members: number };
  audit: { action: string; entity_type: string; created_at: string }[];
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR") : "—");
const fmtTime = (d: string) => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
const UUID = /^[0-9a-f-]{36}$/i;

export default async function BrokerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const a = await requireAdmin();
  const supabase = await createClient();
  const [{ data }, { data: plans }] = await Promise.all([
    supabase.rpc("admin_org_detail", { p_org: id }),
    supabase.from("plans").select("code, name").order("sort_order"),
  ]);
  const d = data as Detail | null;
  if (!d) notFound();
  const card = "rounded-2xl border border-line bg-white p-5 md:p-7";
  const sub = d.subscription;
  return (
    <div className="space-y-6">
      <Link href="/admin/corretores" className="text-sm text-muted underline underline-offset-4 hover:text-ink">← Corretores</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">{d.org.name}</h1>
          <p className="mt-1 text-muted">{d.owner.name} · {d.owner.email}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${d.org.status === "active" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{orgStatusLabels[d.org.status] ?? d.org.status}</span>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-6">
        {[["Imóveis", `${d.counts.properties} (${d.counts.properties_published} publicados)`], ["Leads", d.counts.leads], ["Contatos", d.counts.contacts], ["Negociações", d.counts.deals], ["Usuários", d.counts.members], ["Cadastro", fmt(d.org.created_at)]].map(([l, v]) => (
          <div key={String(l)} className="bg-white p-4"><dt className="text-xs uppercase tracking-wider text-muted">{l}</dt><dd className="mt-1 font-display text-xl">{v}</dd></div>
        ))}
      </dl>

      <section className={card} aria-labelledby="d-info">
        <h2 id="d-info" className="font-display text-2xl">Dados</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Responsável</dt><dd className="mt-0.5 font-medium">{d.owner.name ?? "—"}</dd></div>
          <div><dt className="text-muted">E-mail</dt><dd className="mt-0.5 font-medium break-all">{d.owner.email ?? "—"}</dd></div>
          <div><dt className="text-muted">Telefone</dt><dd className="mt-0.5 font-medium">{d.owner.phone ?? d.org.phone ?? "—"}</dd></div>
          <div><dt className="text-muted">CRECI</dt><dd className="mt-0.5 font-medium">{d.org.creci ?? "—"}</dd></div>
          <div><dt className="text-muted">Site</dt><dd className="mt-0.5 font-medium">{d.site ? `${d.site.slug} · ${d.site.is_published ? "publicado" : "não publicado"}` : "—"}</dd></div>
          <div><dt className="text-muted">Plano</dt><dd className="mt-0.5 font-medium">{sub?.plan_name ?? "—"} · {subStatusLabels[sub?.status ?? ""] ?? "—"}{sub?.trial_ends_at ? ` (teste até ${fmt(sub.trial_ends_at)})` : ""}</dd></div>
        </dl>
      </section>

      <section className={card} aria-labelledby="d-ass">
        <h2 id="d-ass" className="font-display mb-4 text-2xl">Assinatura</h2>
        <p className="mb-4 text-sm text-muted">Ajuste manual. A cobrança automática ainda não existe.</p>
        <SubscriptionControl orgId={d.org.id} plans={plans ?? []} planCode={sub?.plan_code ?? ""} status={sub?.status ?? "trialing"} trialEnds={sub?.trial_ends_at ? sub.trial_ends_at.slice(0, 10) : ""} allowed={can.billing(a.role)} />
      </section>

      <section className={card} aria-labelledby="d-conta">
        <h2 id="d-conta" className="font-display mb-2 text-2xl">Conta</h2>
        <p className="mb-4 text-sm text-muted">Suspender tira o corretor do painel e o site dele do ar. Nada é apagado.</p>
        <OrgStatusControl orgId={d.org.id} status={d.org.status} allowed={can.suspend(a.role)} />
      </section>

      <section className={card} aria-labelledby="d-log">
        <h2 id="d-log" className="font-display mb-3 text-2xl">Últimos registros</h2>
        {d.audit.length === 0 ? <p className="text-muted">Nada registrado.</p> : (
          <ul className="divide-y divide-line text-sm">
            {d.audit.map((l, i) => <li key={i} className="flex justify-between gap-4 py-2"><span>{l.action} · <span className="text-muted">{l.entity_type}</span></span><span className="text-muted">{fmtTime(l.created_at)}</span></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
