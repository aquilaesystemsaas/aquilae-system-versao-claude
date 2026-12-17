import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site-shared";
import { KanbanBoard, type BoardLead, type Stage } from "@/components/crm/kanban-board";
import { fmtDateTime } from "@/lib/crm";
import { moveLead } from "./actions";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const [{ data: stages }, { data: leads, error }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, color, kind, position").eq("organization_id", ws.organization.id).order("position"),
    supabase
      .from("leads")
      .select("id, name, phone, whatsapp, email, message, created_at, status, stage_id, next_action, next_action_at, property:properties(code, title)")
      .eq("organization_id", ws.organization.id).neq("status", "spam")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);
  const now = Date.now();
  const firstOpen = (stages ?? []).find((s) => s.kind === "open")?.id;
  const board: BoardLead[] = (leads ?? []).map((l) => {
    const prop = l.property as unknown as { code: string; title: string } | null;
    const wa = whatsappDigits(l.whatsapp ?? l.phone);
    return {
      id: l.id, name: l.name, stageId: (l.stage_id as string | null) ?? firstOpen ?? "",
      contact: [l.phone ?? l.whatsapp, l.email].filter(Boolean).join(" · "),
      preview: l.message, property: prop ? `${prop.code} ${prop.title}` : null,
      when: fmtDateTime(l.created_at as string), nextAction: l.next_action,
      overdue: Boolean(l.next_action && l.next_action_at && new Date(l.next_action_at as string).getTime() < now),
      wa: wa ? `https://wa.me/${wa}` : null, isNew: l.status === "new",
    };
  });

  return (
    <div className="mx-auto max-w-[96rem]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Leads</h1>
          <p className="mt-1 text-muted">Arraste o cartão para a etapa certa, ou use o seletor de cada lead. Toque no nome para abrir a ficha.</p>
        </div>
        <Link href="/app/leads/novo" className="btn btn-gold">+ Novo lead</Link>
      </div>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os leads.</p>}
      {!error && board.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-2xl">Nenhum lead ainda</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Quem preencher o formulário do seu site aparece aqui automaticamente. Contatos de Instagram, indicação ou telefone você cadastra à mão.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/app/leads/novo" className="btn btn-gold">Cadastrar um lead</Link>
            <Link href="/app/site" className="btn btn-ghost-dark">Configurar meu site</Link>
          </div>
        </div>
      )}
      {board.length > 0 && <div className="mt-6"><KanbanBoard stages={(stages ?? []) as Stage[]} leads={board} move={moveLead} base="/app/leads" /></div>}
    </div>
  );
}
