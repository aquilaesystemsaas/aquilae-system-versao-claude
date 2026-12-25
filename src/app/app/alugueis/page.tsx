import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { formatBRL, formatBRLTile } from "@/lib/utils";
import { brDate, monthName, monthOf, reminderLink, rentalLabel, rentalState, rentalTones, type RentalRow } from "@/lib/rentals";
import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import { WhatsAppIcon } from "@/components/icons";
import { PayButton } from "@/components/rentals/pay-button";

export const metadata: Metadata = { title: "Aluguéis" };
export const dynamic = "force-dynamic";

const filters = { "": "Todos", vencidos: "Vencidos", vencendo: "Vencendo", "em-dia": "Em dia", encerrados: "Encerrados" } as const;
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
  const active = rows.filter((r) => r.status === "active");
  const late = active.filter((r) => rentalState(r) === "late");
  const today = rows[0]?.today;
  const { data: paid } = today ? await supabase.from("rental_payments").select("amount").eq("organization_id", org).gte("paid_on", monthOf(today)).limit(1000) : { data: [] };
  const received = (paid ?? []).reduce((n, p) => n + Number(p.amount), 0);
  const lateValue = late.reduce((n, r) => n + Number(r.amount) * r.overdue_count, 0);
  const shown = rows.filter((r) => inFilter(r, f));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Aluguéis</h1>
          <p className="mt-1 text-muted">Quem paga, quanto e quando vence. A Aquilae avisa você antes e depois do vencimento.</p>
        </div>
        <Link href="/app/alugueis/novo" className="btn btn-gold">+ Novo aluguel</Link>
      </div>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os aluguéis. Atualize a página.</p>}

      {!error && rows.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-2xl">Nenhum aluguel ainda</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Cadastre o inquilino, o valor e o próximo vencimento. Depois é só marcar como pago todo mês.</p>
          <Link href="/app/alugueis/novo" className="btn btn-gold mt-6">Cadastrar o primeiro</Link>
        </div>
      )}

      {rows.length > 0 && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {([["Contratos ativos", String(active.length), false], ["Por mês", formatBRLTile(active.reduce((n, r) => n + Number(r.amount), 0)), false], ["Recebido neste mês", formatBRLTile(received), false], ["Vencido", formatBRLTile(lateValue), lateValue > 0]] as const).map(([l, v, bad]) => (
              <div key={l} className="panel flex flex-col-reverse justify-end p-4 sm:p-5"><dd className={`mt-1 font-display text-xl sm:text-2xl ${bad ? "text-red-700" : ""}`}>{v}</dd><dt className="text-xs text-muted sm:text-sm">{l}</dt></div>
            ))}
          </dl>

          <nav className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Filtrar por situação">
            {(Object.keys(filters) as Filter[]).map((k) => (
              <Link key={k} href={k ? `/app/alugueis?situacao=${k}` : "/app/alugueis"} aria-current={f === k ? "page" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm ${f === k ? "bg-gold font-semibold text-ink" : "bg-white ring-1 ring-line hover:ring-gold"}`}>
                {filters[k]}<span className="text-xs opacity-70">{rows.filter((r) => inFilter(r, k)).length}</span>
              </Link>
            ))}
          </nav>

          {shown.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Nenhum aluguel nesta situação.</p>}
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {shown.map((r) => {
              const st = rentalState(r);
              const wa = reminderLink(r);
              return (
                <li key={r.id} className="panel flex flex-col gap-4 p-4 sm:p-5">
                  <Link href={`/app/alugueis/${r.id}`} className="group flex items-start gap-3.5">
                    <Avatar name={r.tenant_name} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug underline-offset-2 group-hover:underline">{r.property_label}</span>
                      <span className="block truncate text-sm text-muted">{r.tenant_name}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                        <Tag tone={rentalTones[st]}>{rentalLabel(r)}</Tag>
                        {r.next_due && <span>{st === "late" ? "venceu" : "vence"} em {brDate(r.next_due)}</span>}
                        {r.overdue_count > 1 && <span className="font-semibold text-red-700">{r.overdue_count} meses em aberto</span>}
                      </span>
                    </span>
                    <span className="shrink-0 font-display text-lg">{formatBRL(Number(r.amount))}</span>
                  </Link>
                  {r.next_due && (
                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                      <PayButton id={r.id} due={r.next_due} monthLabel={monthName(r.next_due)} className={`chip-btn ${st === "ok" ? "" : "chip-main"}`} />
                      {wa && st !== "ok" && <a href={wa} target="_blank" rel="noopener noreferrer" className="chip-btn"><WhatsAppIcon size={15} />Lembrar<span className="sr-only"> {r.tenant_name} pelo WhatsApp (nova aba)</span></a>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
