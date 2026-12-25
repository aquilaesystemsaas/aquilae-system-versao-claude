import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { formatBRL } from "@/lib/utils";
import { rentalOptions } from "@/lib/rental-options";
import { brDate, monthName, reminderLink, rentalLabel, rentalState, rentalTones, type RentalRow } from "@/lib/rentals";
import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import { WhatsAppIcon } from "@/components/icons";
import { PayButton } from "@/components/rentals/pay-button";
import { RentalStatusControls, UndoPayment } from "@/components/rentals/controls";
import { RentalForm } from "@/components/rentals/rental-form";

export const metadata: Metadata = { title: "Aluguel" };
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function RentalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data } = await supabase.from("rentals_view").select("*").eq("id", id).eq("organization_id", org).maybeSingle();
  if (!data) notFound();
  const r = data as RentalRow;
  const [{ data: payments }, { properties, contacts }] = await Promise.all([
    supabase.from("rental_payments").select("id, month, amount, paid_on").eq("rental_id", id).eq("organization_id", org).order("month", { ascending: false }).limit(60),
    rentalOptions(supabase, org, r.property_id),
  ]);
  const st = rentalState(r);
  const wa = reminderLink(r);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/app/alugueis" className="text-sm text-muted underline">← Voltar aos aluguéis</Link>
        <div className="mt-3 flex items-start gap-4">
          <Avatar name={r.tenant_name} size={56} />
          <div className="min-w-0">
            <h1 className="break-words font-display text-2xl sm:text-3xl">{r.property_label}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted"><Tag tone={rentalTones[st]}>{rentalLabel(r)}</Tag>{r.contact_id ? <Link href={`/app/contatos/${r.contact_id}`} className="underline">{r.tenant_name}</Link> : r.tenant_name}</p>
          </div>
        </div>
      </div>

      <section className="panel p-5 sm:p-7" aria-labelledby="al-prox">
        <h2 id="al-prox" className="text-sm text-muted">{r.next_due ? `Aluguel de ${monthName(r.next_due)}` : st === "ended" ? "Contrato encerrado" : "Todos os meses do contrato estão pagos"}</h2>
        <p className="mt-1 font-display text-4xl">{formatBRL(Number(r.amount))}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          {r.next_due && <div><dt className="text-muted">{st === "late" ? "Venceu em" : "Vence em"}</dt><dd className={`mt-0.5 font-semibold ${st === "late" ? "text-red-700" : ""}`}>{brDate(r.next_due)}</dd></div>}
          <div><dt className="text-muted">Dia do vencimento</dt><dd className="mt-0.5 font-semibold">{r.due_day}</dd></div>
          <div><dt className="text-muted">Contrato até</dt><dd className="mt-0.5 font-semibold">{r.end_date ? brDate(r.end_date) : "Sem data"}</dd></div>
        </dl>
        {r.overdue_count > 1 && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{r.overdue_count} meses em aberto, somando {formatBRL(Number(r.amount) * r.overdue_count)}. Marque um de cada vez, do mais antigo para o mais novo.</p>}
        {r.next_due && (
          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <PayButton id={r.id} due={r.next_due} monthLabel={monthName(r.next_due)} />
            {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-dark"><WhatsAppIcon size={18} />Enviar lembrete<span className="sr-only"> pelo WhatsApp (nova aba)</span></a>
              : <p className="text-sm text-muted">Coloque o WhatsApp do inquilino para enviar lembretes.</p>}
          </div>
        )}
      </section>

      <section className="panel p-5 sm:p-7" aria-labelledby="al-pag">
        <h2 id="al-pag" className="font-display text-xl">Pagamentos</h2>
        {(payments ?? []).length === 0 ? <p className="mt-3 text-sm text-muted">Nenhum pagamento marcado ainda.</p> : (
          <ul className="mt-2 divide-y divide-line">
            {(payments ?? []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0"><p className="font-semibold first-letter:uppercase">{monthName(p.month as string)}</p><p className="text-sm text-muted">{formatBRL(Number(p.amount))} · marcado em {brDate(p.paid_on as string)}</p></div>
                <UndoPayment paymentId={p.id as string} rentalId={r.id} label={monthName(p.month as string)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="panel px-5 py-2 sm:px-7">
        <summary className="add">Editar contrato</summary>
        <div className="pb-5 pt-4">
          <RentalForm v={{ id: r.id, property_id: r.property_id ?? "", property_label: r.property_label, contact_id: r.contact_id ?? "", tenant_name: r.tenant_name, tenant_phone: r.tenant_phone ?? "", amount: Number(r.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 }), due_day: String(r.due_day), first_due: r.first_due, end_date: r.end_date ?? "", notes: r.notes ?? "" }} properties={properties} contacts={contacts} submitLabel="Salvar contrato" />
          <div className="mt-6 border-t border-line pt-4"><RentalStatusControls id={r.id} status={r.status} name={r.tenant_name} /></div>
        </div>
      </details>
    </div>
  );
}
