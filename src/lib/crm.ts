/** Rótulos e funções do CRM (leads, contatos, tarefas e agenda). Sem "use server": pode ser usado em qualquer lugar. */

import type { Tone } from "@/components/tag";

export const contactKinds = { client: "Cliente", owner: "Proprietário", partner: "Parceiro", other: "Outro" } as const;
export type ContactKind = keyof typeof contactKinds;
export const contactTones: Record<ContactKind, Tone> = { client: "blue", owner: "gold", partner: "violet", other: "gray" };

export const leadStatuses: Record<string, { label: string; tone: Tone }> = {
  new: { label: "Novo", tone: "gold" }, contacted: { label: "Em contato", tone: "violet" }, qualified: { label: "Qualificado", tone: "blue" },
  converted: { label: "Convertido", tone: "green" }, lost: { label: "Perdido", tone: "gray" }, spam: { label: "Spam", tone: "gray" },
};

export const interests = { buy: "Comprar", rent: "Alugar", sell_my_property: "Vender o imóvel dele", other: "Outro" } as const;

/** Tipos de registro que o corretor pode lançar no histórico. */
export const activityTypes = {
  note: "Anotação",
  call: "Ligação",
  whatsapp: "WhatsApp",
  email: "E-mail",
  meeting: "Reunião",
  visit: "Visita",
  proposal: "Proposta",
} as const;
export type ActivityType = keyof typeof activityTypes;
/** Tipos que contam como "falei com o cliente" (atualizam o último contato). */
export const contactActivityTypes: ActivityType[] = ["call", "whatsapp", "email", "meeting", "visit", "proposal"];
export const systemActivityLabels: Record<string, string> = { stage_change: "Etapa", system: "Sistema" };

export const appointmentTypes = { visit: "Visita ao imóvel", meeting: "Reunião", call: "Ligação", signing: "Assinatura", other: "Outro" } as const;
export type AppointmentType = keyof typeof appointmentTypes;
export const appointmentStatuses = { scheduled: "Agendado", done: "Realizado", canceled: "Cancelado", no_show: "Não compareceu" } as const;
export type AppointmentStatus = keyof typeof appointmentStatuses;
export const appointmentTones: Record<AppointmentStatus, Tone> = { scheduled: "blue", done: "green", canceled: "gray", no_show: "red" };
export const appointmentTypeTones: Record<AppointmentType, Tone> = { visit: "amber", meeting: "violet", call: "blue", signing: "green", other: "gray" };

export const taskPriorities = { low: "Baixa", medium: "Média", high: "Alta" } as const;
export type TaskPriority = keyof typeof taskPriorities;
export const priorityTones: Record<TaskPriority, Tone> = { low: "gray", medium: "blue", high: "amber" };

export const leadLostReasons = ["Sem resposta", "Comprou com outro corretor", "Desistiu do negócio", "Sem condições financeiras", "Imóvel não disponível", "Outro motivo"];

const TZ = "America/Sao_Paulo";

export const fmtDateTime = (v: string | Date) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(v));
export const fmtDay = (v: string | Date) =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", timeZone: TZ }).format(new Date(v));
export const fmtTime = (v: string | Date) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(v));
export const fmtShortDate = (v: string | Date) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: TZ }).format(new Date(v));

/** "2026-12-17" no fuso de São Paulo (para agrupar por dia). */
export const dayKey = (v: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(v));

/**
 * Campos <input type="datetime-local"> não têm fuso. O Brasil não usa horário de verão desde 2019,
 * então o horário de Brasília é sempre UTC-3.
 */
export function localToIso(v: string | null | undefined): string | null {
  if (!v) return null;
  const d = new Date(`${v}:00-03:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
export function isoToLocalInput(v: string | null | undefined): string {
  if (!v) return "";
  const p = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(v));
  return p.replace(" ", "T");
}

export const onlyText = (v: FormDataEntryValue | null | undefined, max: number): string | null => {
  const s = String(v ?? "").trim().slice(0, max);
  return s || null;
};

export const dealTypes = { sale: "Venda", rent: "Aluguel" } as const;
export type DealType = keyof typeof dealTypes;
export const commissionStatuses = { expected: "Prevista", received: "Recebida", canceled: "Cancelada" } as const;
export type CommissionStatus = keyof typeof commissionStatuses;
export const interestLevels = { low: "Baixo", medium: "Médio", high: "Alto" } as const;
export type InterestLevel = keyof typeof interestLevels;
export const dealLostReasons = ["Cliente desistiu", "Fechou com outro corretor", "Sem financiamento aprovado", "Valor não chegou a acordo", "Problema na documentação", "Outro motivo"];
