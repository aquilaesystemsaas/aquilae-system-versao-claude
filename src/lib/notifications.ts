import type { Tone } from "@/components/tag";

/** Assuntos dos avisos. Todos aparecem nas preferências. */
export const notificationEvents = {
  new_lead: { label: "Novo interessado", hint: "Quando alguém fala com você pelo site ou quer visitar um imóvel." },
  new_submission: { label: "Pedido de avaliação", hint: "Quando um proprietário quer vender o imóvel com você." },
  agenda: { label: "Agenda", hint: "Visita ou reunião chegando, resumo do dia seguinte e o que passou sem ser marcado." },
  tasks: { label: "Atrasos", hint: "Tarefa ou próximo passo de um lead que passou da hora." },
  rentals: { label: "Aluguéis", hint: "Aluguel vencendo, vencido ou contrato perto do fim." },
} as const;
export type NotificationEvent = keyof typeof notificationEvents;
export const isEvent = (v: string): v is NotificationEvent => v in notificationEvents;

export const eventTones: Record<string, Tone> = { new_lead: "gold", new_submission: "green", agenda: "blue", tasks: "red", rentals: "amber" };

export type NotificationRow = { id: string; type: string; title: string; body: string | null; data: Record<string, unknown> | null; read_at: string | null; created_at: string };

/** Destino do aviso. Só aceita telas do painel. */
export function notificationUrl(n: Pick<NotificationRow, "type" | "data">): string {
  const url = n.data?.url;
  if (typeof url === "string" && /^\/app(\/[\w/-]*)?$/.test(url)) return url;
  const lead = n.data?.lead_id;
  if (typeof lead === "string" && /^[0-9a-f-]{36}$/i.test(lead)) return `/app/leads/${lead}`;
  if (n.type === "rentals") return "/app/alugueis";
  return n.type === "new_submission" ? "/app/avaliacoes" : n.type === "agenda" || n.type === "tasks" ? "/app/agenda" : "/app/notificacoes";
}
