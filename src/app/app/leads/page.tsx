import Link from "next/link";
import { Funnel, type Card, type Stage } from "@/components/crm/funnel";
import { FunnelIcon, PlusIcon } from "@/components/icons";
import { CreateButton } from "@/components/shell/create-button";
import { Empty, PageHead } from "@/components/ui/page";
import { ago, dayKey, fmtDay, fmtTime, leadLostReasons } from "@/lib/crm";
import { coverOf, IMG } from "@/lib/photos";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { moveLead } from "./actions";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default async function LeadsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const [{ data: stages }, { data: leads, error }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, color, kind, position").eq("organization_id", ws.organization.id).order("position"),
    supabase.from("leads").select(`id, name, phone, whatsapp, email, message, created_at, status, stage_id, next_action, next_action_at, lost_reason, property:properties(title, ${IMG})`)
      .eq("organization_id", ws.organization.id).neq("status", "spam").order("created_at", { ascending: false }).limit(500),
  ]);
  const now = new Date(), today = dayKey(now), tomorrow = dayKey(new Date(now.getTime() + 86400000));
  const firstOpen = (stages ?? []).find((s) => s.kind === "open")?.id;
  const when = (v: string) => { const k = dayKey(v), t = fmtTime(v), at = t === "00:00" ? "" : ` às ${t}`; return k === today ? `hoje${at}` : k === tomorrow ? `amanhã${at}` : fmtDay(v).split(",")[1]?.trim() ?? ""; };
  const cards = (leads ?? []).map((l): Card & { order: number } => {
    const p = l.property as unknown as { title: string; images: unknown } | null;
    const wa = whatsappDigits(l.whatsapp ?? l.phone), at = l.next_action_at as string | null, isNew = l.status === "new";
    const late = Boolean(l.next_action && at && new Date(at) < now);
    const text = String(l.message ?? "").replace(/\s+/g, " ").slice(0, 140);
    return {
      id: l.id, title: l.name, stageId: (l.stage_id as string | null) ?? firstOpen ?? "", image: coverOf(p?.images), person: true, wa: wa ? `https://wa.me/${wa}` : null,
      bad: late ? "Atrasado" : null,
      line: l.next_action ? `${l.next_action}${at && !late ? `, ${when(at)}` : ""}` : l.lost_reason ? String(l.lost_reason) : isNew ? `${cap(ago(l.created_at as string, now))}${text ? `: ${text}` : ""}` : text || p?.title || cap(ago(l.created_at as string, now)),
      // novo: quem espera há mais tempo primeiro; nas outras etapas, o próximo passo mais perto primeiro
      order: isNew ? new Date(l.created_at as string).getTime() : at ? new Date(at).getTime() : 9e15 - new Date(l.created_at as string).getTime() / 1000,
    };
  }).sort((a, b) => a.order - b.order);

  return (
    <>
      <PageHead title="Leads" actions={<div className="hidden lg:block"><CreateButton seed={{ kind: "lead" }} className="btn btn-sm btn-line"><PlusIcon size={18} />Novo lead</CreateButton></div>} />
      {error && <p role="alert" className="bad">Não foi possível carregar os leads. Atualize a página.</p>}
      {!error && cards.length === 0
        ? <Empty icon={<FunnelIcon size={24} />} title="Nenhum lead ainda" text="Quem falar com você pelo site aparece aqui sozinho. Quem veio de indicação, Instagram ou telefone você cadastra em dois campos."><CreateButton seed={{ kind: "lead" }} className="btn btn-gold"><PlusIcon size={19} />Cadastrar um lead</CreateButton><Link href="/app/site" className="btn btn-line">Ver meu site</Link></Empty>
        : <Funnel stages={(stages ?? []) as Stage[]} cards={cards} move={moveLead} base="/app/leads" noun={["lead", "leads"]} lossTitle="Por que esse lead se perdeu?" reasons={leadLostReasons} nudge />}
    </>
  );
}
