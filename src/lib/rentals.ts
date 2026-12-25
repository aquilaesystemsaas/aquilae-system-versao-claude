import type { Tone } from "@/components/tag";
import { formatBRL } from "@/lib/utils";
import { whatsappDigits } from "@/lib/site-shared";

/** Linha da visão rentals_view: o banco já calcula o próximo vencimento em aberto. */
export type RentalRow = {
  id: string; property_id: string | null; property_label: string; contact_id: string | null; tenant_name: string; tenant_phone: string | null;
  amount: number; due_day: number; first_due: string; end_date: string | null; status: "active" | "ended"; notes: string | null; created_at: string;
  next_due: string | null; overdue_count: number; days_to_due: number | null; today: string;
};

export type RentalState = "late" | "soon" | "ok" | "done" | "ended";
export const SOON_DAYS = 5;

export function rentalState(r: Pick<RentalRow, "status" | "next_due" | "days_to_due">): RentalState {
  if (r.status === "ended") return "ended";
  if (!r.next_due || r.days_to_due === null) return "done";
  return r.days_to_due < 0 ? "late" : r.days_to_due <= SOON_DAYS ? "soon" : "ok";
}

export const rentalTones: Record<RentalState, Tone> = { late: "red", soon: "amber", ok: "green", done: "green", ended: "gray" };

export function rentalLabel(r: Pick<RentalRow, "status" | "next_due" | "days_to_due">): string {
  const d = r.days_to_due ?? 0;
  switch (rentalState(r)) {
    case "ended": return "Encerrado";
    case "done": return "Tudo pago";
    case "late": return `Atrasado há ${-d} ${d === -1 ? "dia" : "dias"}`;
    case "soon": return d === 0 ? "Vence hoje" : d === 1 ? "Vence amanhã" : `Vence em ${d} dias`;
    default: return "Em dia";
  }
}

/** "5 de janeiro", para ler sem fazer conta. */
export const dayMonth = (v: string) => new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${v.slice(0, 10)}T12:00:00Z`));
/** Datas do banco são só dia ("2027-01-10"), sem hora: formata sem mexer em fuso. */
export const brDate = (v: string) => v.slice(0, 10).split("-").reverse().join("/");
export const monthName = (v: string) => new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${v.slice(0, 7)}-01T12:00:00Z`));
export const monthOf = (v: string) => `${v.slice(0, 7)}-01`;

/** Mensagem pronta do lembrete. Abre no WhatsApp do corretor, que ainda pode mudar o texto antes de enviar. */
export function reminderLink(r: RentalRow): string | null {
  const n = whatsappDigits(r.tenant_phone);
  if (!n || !r.next_due || r.status !== "active") return null;
  const d = r.days_to_due ?? 0;
  const when = d < 0 ? `venceu em ${brDate(r.next_due)}` : d === 0 ? "vence hoje" : `vence em ${brDate(r.next_due)}`;
  const text = `Oi, ${r.tenant_name.trim().split(/\s+/)[0]}! Tudo bem? Passando para lembrar que o aluguel (${r.property_label}), no valor de ${formatBRL(Number(r.amount)).replace(/\u00a0/g, " ")}, ${when}. ${d < 0 ? "Se você já pagou, me avise por aqui, por favor." : "Qualquer dúvida, é só me chamar."}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
