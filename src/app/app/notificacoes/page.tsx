import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { dayKey, fmtDay, fmtTime } from "@/lib/crm";
import { eventTones, isEvent, notificationEvents, type NotificationRow } from "@/lib/notifications";
import { BellIcon, CalendarIcon, ChevronRightIcon, FunnelIcon, KeyIcon, ValuationIcon } from "@/components/icons";
import { Tag } from "@/components/tag";
import { PushCard } from "@/components/notifications/push-card";
import { MarkAllButton } from "@/components/notifications/mark-all";

export const metadata: Metadata = { title: "Notificações" };
export const dynamic = "force-dynamic";

const icons: Record<string, typeof BellIcon> = { new_lead: FunnelIcon, new_submission: ValuationIcon, agenda: CalendarIcon, tasks: CalendarIcon, rentals: KeyIcon };

export default async function NotificationsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("notifications").select("id, type, title, body, data, read_at, created_at").eq("user_id", ws.userId).order("created_at", { ascending: false }).limit(60);
  const rows = (data ?? []) as NotificationRow[];
  const unread = rows.filter((n) => !n.read_at).length;
  const now = new Date();
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getTime() - 86400000));
  const groups = new Map<string, NotificationRow[]>();
  rows.forEach((n) => { const k = dayKey(n.created_at); groups.set(k, [...(groups.get(k) ?? []), n]); });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Notificações</h1>
          <p className="mt-1 text-muted">{unread > 0 ? `${unread} ${unread === 1 ? "aviso novo" : "avisos novos"}.` : "Tudo lido."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {unread > 0 && <MarkAllButton />}
          <Link href="/app/configuracoes#notificacoes" className="chip-btn">Escolher avisos</Link>
        </div>
      </div>

      <PushCard userId={ws.userId} />

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os avisos. Atualize a página.</p>}
      {!error && rows.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <span className="kpi-icon mx-auto"><BellIcon size={20} /></span>
          <p className="mt-4 font-display text-xl">Nenhum aviso ainda</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Quando alguém se interessar por um imóvel, uma visita estiver chegando ou uma tarefa atrasar, você vê aqui.</p>
        </div>
      )}

      {Array.from(groups.entries()).map(([k, items]) => (
        <section key={k} aria-labelledby={`d-${k}`}>
          <h2 id={`d-${k}`} className="mb-2 text-sm font-semibold text-muted first-letter:uppercase">{k === today ? "Hoje" : k === yesterday ? "Ontem" : fmtDay(items[0].created_at)}</h2>
          <ul className="panel divide-y divide-line overflow-hidden">
            {items.map((n) => {
              const Icon = icons[n.type] ?? BellIcon;
              return (
                <li key={n.id}>
                  {/* <a> comum: esta rota marca como lido, então não pode ser carregada antes do toque */}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a href={`/app/notificacoes/abrir/${n.id}`} className={`flex items-start gap-3.5 p-4 transition-colors hover:bg-soft sm:px-5 ${n.read_at ? "" : "bg-gold/10"}`}>
                    <span className="kpi-icon shrink-0"><Icon size={19} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={`block leading-snug ${n.read_at ? "font-medium" : "font-bold"}`}>{n.title}{!n.read_at && <span className="sr-only"> (não lido)</span>}</span>
                      {n.body && <span className="mt-0.5 block break-words text-sm text-tx2">{n.body}</span>}
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">{isEvent(n.type) && <Tag tone={eventTones[n.type]}>{notificationEvents[n.type].label}</Tag>}{fmtTime(n.created_at)}</span>
                    </span>
                    {n.read_at ? <ChevronRightIcon size={18} className="mt-2.5 shrink-0 text-muted" /> : <span className="mt-3.5 h-2.5 w-2.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
