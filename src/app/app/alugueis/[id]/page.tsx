import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileWin } from "@/components/crm/file-win";
import { BuildingIcon, CheckIcon, UserIcon, WhatsAppIcon } from "@/components/icons";
import { RentalStatusControls, UndoPayment } from "@/components/rentals/controls";
import { PayButton } from "@/components/rentals/pay-button";
import { RentalForm } from "@/components/rentals/rental-form";
import { EditSheet } from "@/components/ui/edit-sheet";
import { PageHead } from "@/components/ui/page";
import { moneyFrom } from "@/lib/money";
import { coverOf } from "@/lib/photos";
import { brDate, dayMonth, monthName, reminderLink, rentalLabel, rentalState, type RentalRow } from "@/lib/rentals";
import { rentalOptions } from "@/lib/rental-options";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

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
  const [{ data: payments }, { properties, contacts }, { data: imgs }] = await Promise.all([
    supabase.from("rental_payments").select("id, month, amount, paid_on").eq("rental_id", id).eq("organization_id", org).order("month", { ascending: false }).limit(60),
    rentalOptions(supabase, org, r.property_id),
    r.property_id ? supabase.from("property_images").select("storage_path, is_cover, position").eq("property_id", r.property_id).limit(40) : Promise.resolve({ data: [] }),
  ]);
  const st = rentalState(r), wa = reminderLink(r), amount = formatBRLTile(Number(r.amount));
  const line = st === "ended" ? "Contrato encerrado" : !r.next_due ? "Todos os meses estão pagos" : st === "ok" ? `Em dia. Vence ${dayMonth(r.next_due)}` : `${rentalLabel(r)}, ${monthName(r.next_due)}`;

  return (
    <>
      <PageHead back={{ href: "/app/alugueis", label: "Aluguéis" }} title={r.property_label} note={r.tenant_name}
        actions={<EditSheet label="Editar contrato" title="Contrato" trigger="Editar" className="btn btn-sm btn-line">
          <RentalForm v={{ id: r.id, property_id: r.property_id ?? "", property_label: r.property_label, contact_id: r.contact_id ?? "", tenant_name: r.tenant_name, tenant_phone: r.tenant_phone ?? "", amount: moneyFrom(r.amount), due_day: String(r.due_day), first_due: r.first_due, end_date: r.end_date ?? "", notes: r.notes ?? "" }} properties={properties} contacts={contacts} submitLabel="Salvar" />
        </EditSheet>} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div>
          <FileWin image={coverOf(imgs)} title={`${amount} por mês`} text={line}>
            {r.next_due && <PayButton id={r.id} due={r.next_due} monthLabel={monthName(r.next_due)} className="" />}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Lembrar<span className="sr-only"> pelo WhatsApp (nova aba)</span></a>}
            {r.contact_id && <Link href={`/app/contatos/${r.contact_id}`}><UserIcon size={18} />Inquilino</Link>}
            {r.property_id && (!r.contact_id || !wa) && <Link href={`/app/imoveis/${r.property_id}`}><BuildingIcon size={18} />Imóvel</Link>}
          </FileWin>
          {r.overdue_count > 1 && <p className="bad mt-4">{r.overdue_count} meses em aberto, somando {formatBRLTile(Number(r.amount) * r.overdue_count)}. O botão “Recebi” baixa um de cada vez, do mais antigo para o mais novo.</p>}
          {r.next_due && !wa && <p className="hint mt-3">Coloque o WhatsApp do inquilino em Editar para mandar lembretes com um toque.</p>}
        </div>
        <div>
          <section aria-labelledby="al-pag"><div className="sh lg:!pt-0"><h2 id="al-pag">Pagamentos</h2></div>
            {(payments ?? []).length === 0 ? <p className="text-tx2">Nenhum mês recebido ainda.</p> : (
              <ul className="rows rows-0">
                {(payments ?? []).map((p) => (
                  <li key={p.id as string} className="row">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--c-green-bg)] text-[color:var(--c-green-tx)]"><CheckIcon size={18} strokeWidth={2.2} /></span>
                    <div className="min-w-0"><h3 className="first-letter:uppercase">{monthName(p.month as string)}</h3><p className="num">{formatBRLTile(Number(p.amount))}, recebido em {brDate(p.paid_on as string).slice(0, 5)}</p></div>
                    <UndoPayment paymentId={p.id as string} rentalId={r.id} label={monthName(p.month as string)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="al-ct"><div className="sh"><h2 id="al-ct">Contrato</h2></div>
            <dl className="dl">
              <dt>Inquilino</dt><dd>{r.contact_id ? <Link href={`/app/contatos/${r.contact_id}`} className="underline underline-offset-4">{r.tenant_name}</Link> : r.tenant_name}</dd>
              {r.tenant_phone && <><dt>WhatsApp</dt><dd className="num">{r.tenant_phone}</dd></>}
              <dt>Vence todo dia</dt><dd>{r.due_day}</dd>
              <dt>Vai até</dt><dd>{r.end_date ? brDate(r.end_date) : "Sem data para acabar"}</dd>
              {r.property_id && <><dt>Imóvel</dt><dd><Link href={`/app/imoveis/${r.property_id}`} className="underline underline-offset-4">Abrir cadastro</Link></dd></>}
            </dl>
            {r.notes && <p className="mt-4 whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{r.notes}</p>}
            <div className="mt-5"><RentalStatusControls id={r.id} status={r.status} name={r.tenant_name} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
