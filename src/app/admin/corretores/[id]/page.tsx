import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Tag } from "@/components/tag";
import { PageHead } from "@/components/ui/page";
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

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "sem data");
const fmtTime = (d: string) => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const acts: Record<string, string> = { insert: "Criou", update: "Alterou", delete: "Excluiu" };
const things: Record<string, string> = { organizations: "a conta", subscriptions: "a assinatura", memberships: "um usuário", properties: "um imóvel", sites: "o site", leads: "um lead", contacts: "um contato", deals: "uma negociação", commissions: "uma comissão", rentals: "um aluguel", appointments: "um compromisso", tasks: "uma tarefa", plans: "um plano" };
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
  const sub = d.subscription, ok = d.org.status === "active";
  const facts: [string, string][] = [["Responsável", d.owner.name ?? "Não informado"], ["E-mail", d.owner.email ?? "Não informado"], ["Telefone", d.owner.phone ?? d.org.phone ?? "Não informado"], ["CRECI", d.org.creci ?? "Não informado"], ["Site", d.site ? `${d.site.slug}, ${d.site.is_published ? "no ar" : "fora do ar"}` : "Não criado"], ["Cadastro", fmt(d.org.created_at)]];
  const stats: [number, string, string?][] = [[d.counts.properties, d.counts.properties === 1 ? "imóvel" : "imóveis", `${d.counts.properties_published} no site`], [d.counts.leads, d.counts.leads === 1 ? "lead" : "leads"], [d.counts.contacts, d.counts.contacts === 1 ? "contato" : "contatos"], [d.counts.deals, d.counts.deals === 1 ? "negociação" : "negociações"]];
  return (
    <>
      <PageHead back={{ href: "/admin/corretores", label: "Corretores" }} title={d.org.name} note={d.owner.email} actions={<Tag tone={ok ? "green" : "red"}>{orgStatusLabels[d.org.status] ?? d.org.status}</Tag>} />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">{stats.map(([n, l, h]) => <div key={l} className="flex flex-col-reverse justify-end border-l border-line pl-4 first:border-l-0 first:pl-0 max-sm:[&:nth-child(3)]:border-l-0 max-sm:[&:nth-child(3)]:pl-0"><dt className="text-tx2">{l}{h && <span className="hint block">{h}</span>}</dt><dd className="num text-[1.875rem] font-medium leading-9 tracking-[-0.035em]">{n}</dd></div>)}</dl>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10">
        <div>
          <section aria-labelledby="d-ass" className="panel box mt-7"><h2 id="d-ass">Assinatura</h2><p className="mb-4 mt-0.5 text-sm text-tx2">{sub?.plan_name ? `${sub.plan_name}, ${(subStatusLabels[sub.status] ?? sub.status).toLowerCase()}${sub.trial_ends_at ? `, teste até ${fmt(sub.trial_ends_at)}` : ""}.` : "Sem assinatura."} O ajuste é manual; a cobrança automática ainda não existe.</p>
            <SubscriptionControl orgId={d.org.id} plans={plans ?? []} planCode={sub?.plan_code ?? ""} status={sub?.status ?? "trialing"} trialEnds={sub?.trial_ends_at ? sub.trial_ends_at.slice(0, 10) : ""} allowed={can.billing(a.role)} />
          </section>
          <section aria-labelledby="d-conta" className="panel box mt-4"><h2 id="d-conta">Conta</h2><p className="mb-4 mt-0.5 text-sm text-tx2">Suspender tira o corretor do painel e o site dele do ar. Nada é apagado.</p><OrgStatusControl orgId={d.org.id} status={d.org.status} allowed={can.suspend(a.role)} /></section>
        </div>
        <div>
          <section aria-labelledby="d-info"><div className="sh"><h2 id="d-info">Dados</h2></div><dl className="dl">{facts.map(([l, v]) => <Fragment key={l}><dt>{l}</dt><dd>{v}</dd></Fragment>)}</dl></section>
          <section aria-labelledby="d-log"><div className="sh"><h2 id="d-log">Últimos registros</h2></div>
            {d.audit.length === 0 ? <p className="text-tx2">Nada registrado.</p> : <ul className="line-list">{d.audit.slice(0, 8).map((l, i) => <li key={i} data-auto><p>{acts[l.action] ?? l.action} {things[l.entity_type] ?? l.entity_type}</p><p className="hint">{fmtTime(l.created_at)}</p></li>)}</ul>}
          </section>
        </div>
      </div>
    </>
  );
}
