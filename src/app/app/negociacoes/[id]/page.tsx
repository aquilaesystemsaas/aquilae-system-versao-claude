import Link from "next/link";
import { notFound } from "next/navigation";
import { CommissionCard, DeleteDealButton } from "@/components/crm/deal-controls";
import { DealForm, type DealPropertyOption } from "@/components/crm/deal-form";
import { FileWin } from "@/components/crm/file-win";
import { Conversations, type Act } from "@/components/crm/person";
import { StageMover } from "@/components/crm/stage-mover";
import { BuildingIcon, UserIcon, WhatsAppIcon } from "@/components/icons";
import { EditSheet } from "@/components/ui/edit-sheet";
import { PageHead } from "@/components/ui/page";
import { dealTypes, firstName, fmtShortDate, type DealType } from "@/lib/crm";
import { moneyFrom } from "@/lib/money";
import { coverOf, IMG } from "@/lib/photos";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Negociação" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const date = (v: string) => fmtShortDate(`${v}T12:00:00-03:00`);

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data: d } = await supabase.from("deals").select(`*, contact:contacts(id, full_name, phone, whatsapp), property:properties(id, code, title, neighborhood, ${IMG})`).eq("id", id).eq("organization_id", org).maybeSingle();
  if (!d) notFound();
  const [{ data: stages }, { data: comm }, { data: acts }, { data: contacts }, { data: props }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, kind").eq("organization_id", org).order("position"),
    supabase.from("commissions").select("*").eq("deal_id", id).eq("organization_id", org).order("created_at").limit(1).maybeSingle(),
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", org).eq("deal_id", id).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("contacts").select("id, full_name").eq("organization_id", org).order("full_name").limit(500),
    supabase.from("properties").select("id, code, title, sale_price, rent_price").eq("organization_id", org).neq("status", "archived").order("code").limit(500),
  ]);

  const c = d.contact as unknown as { id: string; full_name: string; phone: string | null; whatsapp: string | null } | null;
  const p = d.property as unknown as { id: string; code: string; title: string; neighborhood: string | null; images: unknown } | null;
  const wa = c ? whatsappDigits(c.whatsapp ?? c.phone) : null, type = dealTypes[d.deal_type as DealType] ?? "Negócio";
  const options: DealPropertyOption[] = (props ?? []).map((x) => ({ id: x.id, label: `${x.code}, ${x.title}`, sale: x.sale_price != null ? Number(x.sale_price) : null, rent: x.rent_price != null ? Number(x.rent_price) : null }));

  return (
    <>
      <PageHead back={{ href: "/app/negociacoes", label: "Negociações" }} title={d.title} note={[type, c?.full_name].filter(Boolean).join(" para ")}
        actions={<EditSheet label="Editar negociação" title="Dados da negociação" trigger="Editar" className="btn btn-sm btn-line">
          <DealForm v={{ id: d.id, title: d.title, deal_type: d.deal_type, contact_id: (d.contact_id as string) ?? "", property_id: (d.property_id as string) ?? "", value: moneyFrom(d.value), expected: (d.expected_close_date as string) ?? "", notes: d.notes ?? "" }} contacts={(contacts ?? []).map((x) => ({ id: x.id, label: x.full_name }))} properties={options} submitLabel="Salvar" />
        </EditSheet>} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div>
          <FileWin image={coverOf(p?.images)} title={d.value != null ? `${formatBRLTile(Number(d.value))}${d.deal_type === "rent" ? " por mês" : ""}` : "Valor a combinar"} text={p ? [p.title, p.neighborhood].filter(Boolean).join(", ") : "Ainda sem imóvel ligado"}>
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Chamar</a>}
            {c && <Link href={`/app/contatos/${c.id}`}><UserIcon size={18} />Cliente</Link>}
            {p && <Link href={`/app/imoveis/${p.id}`}><BuildingIcon size={18} />Imóvel</Link>}
          </FileWin>
          <section aria-labelledby="conversas" className="hidden lg:block"><div className="sh"><h2 id="conversas">Conversas</h2></div><Conversations items={(acts ?? []) as Act[]} dealId={d.id} name={c ? firstName(c.full_name) : undefined} /></section>
        </div>
        <div>
          <section aria-labelledby="etapa" className="panel mt-5 px-4 pb-4 pt-3.5 lg:mt-0"><h2 id="etapa" className="hint !font-semibold !tracking-normal">Andamento</h2><StageMover key={d.stage_id as string} what="deal" id={d.id} stages={(stages ?? []) as { id: string; name: string; kind: string }[]} stageId={d.stage_id as string} lostReason={d.lost_reason as string | null} /></section>
          <div className="mt-5"><CommissionCard dealId={d.id} dealValue={d.value != null ? Number(d.value) : null} c={{ percentage: comm?.percentage != null ? String(comm.percentage).replace(".", ",") : "", amount: moneyFrom(comm?.amount), value: comm?.amount != null ? Number(comm.amount) : null, status: (comm?.status as string) ?? "expected", due: (comm?.due_date as string) ?? "", notes: (comm?.notes as string) ?? "", dueLabel: comm?.due_date ? date(comm.due_date as string) : null, receivedLabel: comm?.received_at ? fmtShortDate(comm.received_at as string) : null }} /></div>
          <section aria-labelledby="conversas-c" className="lg:hidden"><div className="sh"><h2 id="conversas-c">Conversas</h2></div><Conversations items={(acts ?? []) as Act[]} dealId={d.id} name={c ? firstName(c.full_name) : undefined} /></section>
          <section aria-labelledby="dados"><div className="sh"><h2 id="dados">Dados</h2></div>
            <dl className="dl"><dt>Tipo</dt><dd>{type}</dd>{d.expected_close_date && <><dt>Deve fechar</dt><dd>{date(d.expected_close_date as string)}</dd></>}<dt>Aberta em</dt><dd>{fmtShortDate(d.created_at as string)}</dd>{p && <><dt>Código</dt><dd>{p.code}</dd></>}</dl>
            {d.notes && <p className="mt-4 whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{d.notes}</p>}
            <div className="mt-5"><DeleteDealButton id={d.id} name={d.title} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
