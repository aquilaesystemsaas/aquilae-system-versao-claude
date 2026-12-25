import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { KeyIcon, PlusIcon, WhatsAppIcon } from "@/components/icons";
import { PayButton } from "@/components/rentals/pay-button";
import { Empty, PageHead } from "@/components/ui/page";
import { coverOf } from "@/lib/photos";
import { dayMonth, monthName, monthOf, reminderLink, rentalLabel, rentalState, type RentalRow, type RentalState } from "@/lib/rentals";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Aluguéis" };
export const dynamic = "force-dynamic";

const filters = { "": "Todos", vencidos: "Atrasados", vencendo: "Vencendo", "em-dia": "Em dia", encerrados: "Encerrados" } as const;
type Filter = keyof typeof filters;
const inFilter = (r: RentalRow, f: Filter) => {
  const s = rentalState(r);
  return f === "" ? s !== "ended" : f === "vencidos" ? s === "late" : f === "vencendo" ? s === "soon" : f === "em-dia" ? s === "ok" || s === "done" : s === "ended";
};

export default async function RentalsPage({ searchParams }: { searchParams: Promise<{ situacao?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const f: Filter = sp.situacao && sp.situacao in filters ? (sp.situacao as Filter) : "";
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data, error } = await supabase.from("rentals_view").select("*").eq("organization_id", org).order("next_due", { ascending: true, nullsFirst: false }).limit(500);
  const rows = (data ?? []) as RentalRow[];
  const active = rows.filter((r) => r.status === "active"), late = active.filter((r) => rentalState(r) === "late");
  const today = rows[0]?.today;
  const ids = [...new Set(rows.map((r) => r.property_id).filter(Boolean))] as string[];
  const [{ data: paid }, { data: imgs }] = await Promise.all([
    today ? supabase.from("rental_payments").select("amount").eq("organization_id", org).gte("paid_on", monthOf(today)).limit(1000) : Promise.resolve({ data: [] as { amount: number }[] }),
    ids.length ? supabase.from("property_images").select("property_id, storage_path, is_cover, position").in("property_id", ids).limit(3000) : Promise.resolve({ data: [] as { property_id: string }[] }),
  ]);
  const cover = (id: string | null) => (id ? coverOf((imgs ?? []).filter((i) => i.property_id === id)) : null);
  const received = (paid ?? []).reduce((n, p) => n + Number(p.amount), 0);
  const lateValue = late.reduce((n, r) => n + Number(r.amount) * r.overdue_count, 0);
  const perMonth = active.reduce((n, r) => n + Number(r.amount), 0);
  const shown = rows.filter((r) => inFilter(r, f));
  const groups: [string, RentalState[]][] = f === "" ? [["Atrasados", ["late"]], ["Vencendo", ["soon"]], ["Em dia", ["ok", "done"]]] : [["", ["late", "soon", "ok", "done", "ended"]]];

  const split = f === "" && shown.some((r) => ["late", "soon"].includes(rentalState(r))) && shown.some((r) => ["ok", "done"].includes(rentalState(r)));

  return (
    <>
      <PageHead title="Aluguéis" actions={rows.length ? <Link href="/app/alugueis/novo" className="btn btn-sm btn-line"><PlusIcon size={18} />Novo</Link> : undefined} />
      {error && <p role="alert" className="bad">Não foi possível carregar os aluguéis. Atualize a página.</p>}
      {!error && rows.length === 0 && (
        <Empty icon={<KeyIcon size={24} />} title="Nenhum aluguel ainda" text="Cadastre o inquilino, o valor e o próximo vencimento. A Aquilae avisa você antes e depois de cada vencimento."><Link href="/app/alugueis/novo" className="btn btn-gold"><PlusIcon size={19} />Cadastrar aluguel</Link></Empty>
      )}
      {rows.length > 0 && (
        <>
          <section className="deep lg:grid lg:grid-cols-[auto_auto_1fr] lg:items-end lg:gap-12 lg:!py-5" aria-label="Resumo">
            <div><p className="n">{formatBRLTile(received)}</p><p>recebido neste mês</p></div>
            <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.75rem),1fr))] gap-x-4 gap-y-3 border-t border-[rgba(163,187,219,.16)] pt-3.5 lg:mt-0 lg:gap-12 lg:border-0 lg:pt-0 [&_dd]:text-[clamp(1rem,4.8vw,1.125rem)] [&_dd]:font-semibold [&_dd]:tracking-[-0.02em] [&_dt]:text-sm [&_dt]:text-[#AEBAC9] [&>div]:flex [&>div]:flex-col-reverse [&>div]:justify-end">
              <div><dt>{late.length ? `em atraso, ${late.length === 1 ? "1 contrato" : `${late.length} contratos`}` : "nada em atraso"}</dt><dd className={`num ${late.length ? "text-[#F19A91]" : ""}`}>{formatBRLTile(lateValue)}</dd></div>
              <div><dt>por mês em {active.length === 1 ? "1 contrato" : `${active.length} contratos`}</dt><dd className="num">{formatBRLTile(perMonth)}</dd></div>
            </dl>
          </section>
          <nav className="opts opts-x mt-4" aria-label="Situação">
            {(Object.keys(filters) as Filter[]).map((k) => { const n = rows.filter((r) => inFilter(r, k)).length; return <Link key={k} href={k ? `/app/alugueis?situacao=${k}` : "/app/alugueis"} aria-current={f === k ? "page" : undefined} className="opt !min-h-10 !text-sm">{filters[k]}{k && n > 0 ? <span className="num ml-1.5 opacity-70">{n}</span> : null}</Link>; })}
          </nav>
          {shown.length === 0 && <Empty title="Nenhum aluguel aqui" text="Nenhum contrato nessa situação." />}
          <div className={split ? "lg:grid lg:grid-cols-2 lg:gap-x-12" : ""}>
          {groups.map(([title, states]) => {
            const list = shown.filter((r) => states.includes(rentalState(r)));
            if (!list.length) return null;
            return (
              <section key={title || "lista"} aria-label={title || filters[f]} className={split ? (title === "Em dia" ? "lg:col-start-2 lg:row-span-2 lg:row-start-1" : "lg:col-start-1") : ""}>
                {title ? <h2 className="grp">{title}</h2> : <div className="h-3" />}
                <ul className={`rows ${split ? "" : "lg:grid lg:grid-cols-2 lg:gap-x-12 lg:[&>li:nth-child(2)]:before:hidden"}`}>
                  {list.map((r) => {
                    const st = rentalState(r), wa = reminderLink(r), img = cover(r.property_id), act = (st === "late" || st === "soon") && r.next_due;
                    return (
                      <li key={r.id} className="row !items-start">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {img ? <img src={img} alt="" loading="lazy" className="thumb" /> : <Avatar name={r.tenant_name} size={52} />}
                        <div className="min-w-0">
                          <h3><Link href={`/app/alugueis/${r.id}`} className="hit">{r.property_label}</Link></h3>
                          <p className="truncate">{r.tenant_name}</p>
                          <p className={st === "late" ? "bad" : ""}>{rentalLabel(r)}{r.next_due && st === "ok" ? `, vence ${dayMonth(r.next_due)}` : ""}{r.overdue_count > 1 ? `, ${r.overdue_count} meses em aberto` : ""}</p>
                        </div>
                        <p className="num !text-base !font-semibold !text-tx">{formatBRLTile(Number(r.amount))}</p>
                        {act && <div className="up col-span-2 col-start-2 mt-2.5 flex flex-wrap gap-2"><PayButton id={r.id} due={r.next_due!} monthLabel={monthName(r.next_due!)} />{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="mini"><WhatsAppIcon size={17} />Lembrar<span className="sr-only"> {r.tenant_name} pelo WhatsApp (nova aba)</span></a>}</div>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          </div>
        </>
      )}
    </>
  );
}
