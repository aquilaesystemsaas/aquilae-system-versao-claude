import { Tag } from "@/components/tag";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site-shared";
import { formatBRL } from "@/lib/utils";
import { ActivityTimeline } from "@/components/crm/activity-timeline";
import { ActivityForm } from "@/components/crm/activity-form";
import { CommissionForm, DealStageControl, DeleteDealButton } from "@/components/crm/deal-controls";
import { DealForm, type DealPropertyOption } from "@/components/crm/deal-form";
import { dealTypes, fmtDateTime, type DealType } from "@/lib/crm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Negociação" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const num = (v: unknown) => (v == null ? "" : String(v).replace(".", ","));

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data: d } = await supabase.from("deals").select("*, contact:contacts(id, full_name, phone, whatsapp, email), property:properties(id, code, title)").eq("id", id).eq("organization_id", org).maybeSingle();
  if (!d) notFound();

  const [{ data: stages }, { data: comm }, { data: acts }, { data: contacts }, { data: props }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, kind").eq("organization_id", org).order("position"),
    supabase.from("commissions").select("*").eq("deal_id", id).eq("organization_id", org).order("created_at").limit(1).maybeSingle(),
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", org).eq("deal_id", id).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("contacts").select("id, full_name").eq("organization_id", org).order("full_name").limit(500),
    supabase.from("properties").select("id, code, title, sale_price, rent_price").eq("organization_id", org).neq("status", "archived").order("code").limit(500),
  ]);

  const c = d.contact as unknown as { id: string; full_name: string; phone: string | null; whatsapp: string | null; email: string | null } | null;
  const p = d.property as unknown as { id: string; code: string; title: string } | null;
  const wa = c ? whatsappDigits(c.whatsapp ?? c.phone) : null;
  const stage = (stages ?? []).find((s) => s.id === d.stage_id);
  const options: DealPropertyOption[] = (props ?? []).map((x) => ({ id: x.id, label: `${x.code} — ${x.title}`, sale: x.sale_price != null ? Number(x.sale_price) : null, rent: x.rent_price != null ? Number(x.rent_price) : null }));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/app/negociacoes" className="text-sm text-muted underline">← Voltar às negociações</Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words font-display text-2xl sm:text-3xl md:text-4xl">{d.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">{stage && <Tag tone={stage.kind === "won" ? "green" : stage.kind === "lost" ? "gray" : "blue"}>{stage.name}</Tag>}{dealTypes[d.deal_type as DealType] ?? d.deal_type}{d.value != null ? ` · ${formatBRL(Number(d.value))}` : ""}{d.lost_reason ? ` · perdida: ${d.lost_reason}` : ""}</p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !px-3 !py-2.5 sm:!px-6">WhatsApp<span className="sr-only"> (nova aba)</span></a>}
            {c && <Link href={`/app/contatos/${c.id}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Ficha do cliente</Link>}
            {p && <Link href={`/app/imoveis/${p.id}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Ver imóvel</Link>}
          </div>
        </div>
      </div>

      <section aria-labelledby="etapa" className="panel p-4 sm:p-6">
        <h2 id="etapa" className="mb-4 font-display text-xl">Andamento</h2>
        <DealStageControl dealId={d.id} stages={(stages ?? []) as { id: string; name: string; kind: string }[]} stageId={d.stage_id as string} />
      </section>

      <section aria-labelledby="com" className="panel p-4 sm:p-6">
        <h2 id="com" className="mb-1 font-display text-xl">Comissão</h2>
        <p className="mb-4 text-sm text-muted">Informe o percentual e o valor é calculado sobre o valor da negociação, ou digite o valor combinado.</p>
        <CommissionForm
          dealId={d.id} dealValue={d.value != null ? Number(d.value) : null}
          c={{ percentage: num(comm?.percentage), amount: num(comm?.amount), status: (comm?.status as string) ?? "expected", due: (comm?.due_date as string) ?? "", notes: (comm?.notes as string) ?? "", receivedLabel: comm?.received_at ? fmtDateTime(comm.received_at as string) : null }}
        />
      </section>

      <section aria-labelledby="hist" className="panel p-4 sm:p-6">
        <h2 id="hist" className="font-display text-xl">Histórico</h2>
        <div className="mt-4"><ActivityForm dealId={d.id} /></div>
        <div className="mt-6 border-t border-line pt-5"><ActivityTimeline items={(acts ?? []) as never} /></div>
      </section>

      <section aria-labelledby="dados" className="panel p-4 sm:p-6">
        <h2 id="dados" className="mb-4 font-display text-xl">Dados da negociação</h2>
        <DealForm
          v={{ id: d.id, title: d.title, deal_type: d.deal_type, contact_id: (d.contact_id as string) ?? "", property_id: (d.property_id as string) ?? "", value: num(d.value), expected: (d.expected_close_date as string) ?? "", notes: d.notes ?? "" }}
          contacts={(contacts ?? []).map((x) => ({ id: x.id, label: x.full_name }))} properties={options} submitLabel="Salvar negociação"
        />
        <div className="mt-6 border-t border-line pt-3"><DeleteDealButton id={d.id} name={d.title} /></div>
      </section>
    </div>
  );
}
