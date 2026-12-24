import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site-shared";
import { formatBRL, formatBRLTile } from "@/lib/utils";
import { KanbanBoard, type BoardLead, type Stage } from "@/components/crm/kanban-board";
import { dealLostReasons, dealTypes, fmtShortDate, type DealType } from "@/lib/crm";
import { moveDeal } from "./actions";

export const metadata = { title: "Negociações" };
export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const [{ data: stages }, { data: deals, error }, { data: comms }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, color, kind, position").eq("organization_id", org).order("position"),
    supabase.from("deals").select("id, title, deal_type, value, stage_id, expected_close_date, created_at, contact:contacts(full_name, phone, whatsapp), property:properties(code, title)").eq("organization_id", org).order("created_at", { ascending: false }).limit(500),
    supabase.from("commissions").select("deal_id, amount, status").eq("organization_id", org),
  ]);
  const kindOf = new Map((stages ?? []).map((s) => [s.id, s.kind as string]));
  const commOf = new Map((comms ?? []).map((c) => [c.deal_id as string, c]));

  const open = (deals ?? []).filter((d) => kindOf.get(d.stage_id as string) === "open");
  const openValue = open.reduce((s, d) => s + Number(d.value ?? 0), 0);
  const expected = (comms ?? []).filter((c) => c.status === "expected").reduce((s, c) => s + Number(c.amount), 0);
  const received = (comms ?? []).filter((c) => c.status === "received").reduce((s, c) => s + Number(c.amount), 0);

  const board: BoardLead[] = (deals ?? []).map((d) => {
    const c = d.contact as unknown as { full_name: string; phone: string | null; whatsapp: string | null } | null;
    const p = d.property as unknown as { code: string; title: string } | null;
    const wa = c ? whatsappDigits(c.whatsapp ?? c.phone) : null;
    const comm = commOf.get(d.id as string);
    return {
      id: d.id as string, name: d.title as string, stageId: d.stage_id as string,
      contact: [c?.full_name, d.expected_close_date ? `previsão ${fmtShortDate(`${d.expected_close_date}T12:00:00-03:00`)}` : null].filter(Boolean).join(" · "),
      preview: null, property: p ? `${p.code} ${p.title}` : null, when: `${dealTypes[d.deal_type as DealType] ?? ""}`,
      nextAction: null, overdue: false, wa: wa ? `https://wa.me/${wa}` : null, isNew: false,
      meta: d.value != null ? `${formatBRL(Number(d.value))}${comm ? ` · comissão ${formatBRL(Number(comm.amount))}` : ""}` : comm ? `Comissão ${formatBRL(Number(comm.amount))}` : null,
    };
  });

  return (
    <div className="mx-auto max-w-[96rem]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Negociações</h1>
          <p className="mt-1 text-muted">Cada venda ou aluguel em andamento, com valor, imóvel, cliente e comissão.</p>
        </div>
        <Link href="/app/negociacoes/novo" className="btn btn-gold">+ Nova negociação</Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Em andamento", String(open.length)], ["Valor em andamento", formatBRLTile(openValue)], ["Comissão a receber", formatBRLTile(expected)], ["Comissão recebida", formatBRLTile(received)]].map(([l, v]) => (
          <div key={l} className="panel flex flex-col-reverse justify-end p-4 sm:p-5"><dd className="mt-1 font-display text-xl sm:text-2xl">{v}</dd><dt className="text-xs text-muted sm:text-sm">{l}</dt></div>
        ))}
      </dl>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar as negociações.</p>}
      {!error && board.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-2xl">Nenhuma negociação ainda</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Quando um cliente avançar para proposta ou visita, abra uma negociação para acompanhar valor, prazo e a sua comissão.</p>
          <Link href="/app/negociacoes/novo" className="btn btn-gold mt-6">Criar a primeira negociação</Link>
        </div>
      )}
      {board.length > 0 && (
        <div className="mt-6">
          <KanbanBoard stages={(stages ?? []) as Stage[]} leads={board} move={moveDeal} base="/app/negociacoes" label="Funil de negociações" emptyText="Nada nesta etapa" people={false} lostTitle="Por que a negociação foi perdida?" lostReasons={dealLostReasons} />
        </div>
      )}
    </div>
  );
}
