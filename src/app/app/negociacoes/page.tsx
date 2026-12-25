import Link from "next/link";
import { Funnel, type Card, type Stage } from "@/components/crm/funnel";
import { DealIcon, PlusIcon } from "@/components/icons";
import { Empty, PageHead } from "@/components/ui/page";
import { dealLostReasons, shortName } from "@/lib/crm";
import { coverOf, IMG } from "@/lib/photos";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";
import { moveDeal } from "./actions";

export const metadata = { title: "Negociações" };
export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const [{ data: stages }, { data: deals, error }, { data: comms }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, color, kind, position").eq("organization_id", org).order("position"),
    supabase.from("deals").select(`id, title, deal_type, value, stage_id, expected_close_date, lost_reason, created_at, contact:contacts(full_name, phone, whatsapp), property:properties(title, ${IMG})`).eq("organization_id", org).order("created_at", { ascending: false }).limit(500),
    supabase.from("commissions").select("deal_id, amount, status").eq("organization_id", org),
  ]);
  const kindOf = new Map((stages ?? []).map((s) => [s.id as string, s.kind as string]));
  const commOf = new Map((comms ?? []).map((c) => [c.deal_id as string, c]));
  const open = (deals ?? []).filter((d) => kindOf.get(d.stage_id as string) === "open");
  const sum = (l: { amount: unknown }[]) => l.reduce((n, c) => n + Number(c.amount), 0);
  const openValue = open.reduce((n, d) => n + Number(d.value ?? 0), 0);
  const expected = sum((comms ?? []).filter((c) => c.status === "expected")), received = sum((comms ?? []).filter((c) => c.status === "received"));
  const now = new Date();
  const day = (v: string) => new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${v}T12:00:00Z`));

  const cards: Card[] = (deals ?? []).map((d) => {
    const c = d.contact as unknown as { full_name: string; phone: string | null; whatsapp: string | null } | null;
    const p = d.property as unknown as { title: string; images: unknown } | null;
    const wa = c ? whatsappDigits(c.whatsapp ?? c.phone) : null, comm = commOf.get(d.id as string), isOpen = kindOf.get(d.stage_id as string) === "open";
    const late = isOpen && d.expected_close_date && new Date(`${d.expected_close_date}T23:59:59-03:00`) < now;
    return {
      id: d.id as string, title: d.title as string, stageId: d.stage_id as string, image: coverOf(p?.images), person: false, wa: wa ? `https://wa.me/${wa}` : null,
      value: d.value != null ? `${formatBRLTile(Number(d.value))}${d.deal_type === "rent" ? " por mês" : ""}` : null,
      bad: late ? "Passou da previsão" : null,
      line: [c ? shortName(c.full_name) : null, d.lost_reason ? String(d.lost_reason) : isOpen && d.expected_close_date && !late ? `fecha ${day(d.expected_close_date as string)}` : comm ? `comissão ${formatBRLTile(Number(comm.amount))}` : null].filter(Boolean).join(", "),
    };
  });

  return (
    <>
      <PageHead title="Negociações" actions={cards.length ? <Link href="/app/negociacoes/novo" className="btn btn-sm btn-line"><PlusIcon size={18} />Nova</Link> : undefined} />
      {error && <p role="alert" className="bad">Não foi possível carregar as negociações. Atualize a página.</p>}
      {!error && cards.length === 0 ? (
        <Empty icon={<DealIcon size={24} />} title="Nenhuma negociação ainda" text="Quando um cliente avançar para visita ou proposta, abra uma negociação para acompanhar valor, prazo e a sua comissão."><Link href="/app/negociacoes/novo" className="btn btn-gold"><PlusIcon size={19} />Abrir negociação</Link></Empty>
      ) : (
        <>
          <section className="deep mb-5 lg:grid lg:grid-cols-[auto_auto_1fr] lg:items-end lg:gap-12 lg:!py-5" aria-label="Resumo">
            <div><p className="n">{formatBRLTile(expected)}</p><p>de comissão a receber</p></div>
            <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.75rem),1fr))] gap-x-4 gap-y-3 border-t border-[rgba(163,187,219,.16)] pt-3.5 lg:mt-0 lg:gap-12 lg:border-0 lg:pt-0 [&_dd]:text-[clamp(1rem,4.8vw,1.125rem)] [&_dd]:font-semibold [&_dd]:tracking-[-0.02em] [&_dt]:text-sm [&_dt]:text-[#AEBAC9] [&>div]:flex [&>div]:flex-col-reverse [&>div]:justify-end"><div><dt>já recebida</dt><dd className="num">{formatBRLTile(received)}</dd></div><div><dt>em {open.length} {open.length === 1 ? "negócio aberto" : "negócios abertos"}</dt><dd className="num">{formatBRLTile(openValue)}</dd></div></dl>
          </section>
          <Funnel stages={(stages ?? []) as Stage[]} cards={cards} move={moveDeal} base="/app/negociacoes" noun={["negociação", "negociações"]} lossTitle="Por que a negociação se perdeu?" reasons={dealLostReasons} />
        </>
      )}
    </>
  );
}
