import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { dayKey, fmtDay, fmtTime } from "@/lib/crm";
import type { NotificationRow } from "@/lib/notifications";
import { BellIcon, CalendarIcon, FunnelIcon, KeyIcon, ValuationIcon } from "@/components/icons";
import { Empty, PageHead } from "@/components/ui/page";
import { PushCard } from "@/components/notifications/push-card";
import { MarkAllButton } from "@/components/notifications/mark-all";

export const metadata: Metadata = { title: "Avisos" };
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
    <div className="narrow">
      <PageHead title="Avisos" note={error ? undefined : unread > 0 ? `${unread} ${unread === 1 ? "aviso novo" : "avisos novos"}` : "Tudo lido"}
        actions={unread > 0 ? <MarkAllButton /> : undefined} />
      <PushCard userId={ws.userId} />
      {error && <p role="alert" className="mt-4 bad">Não foi possível carregar os avisos. Atualize a página.</p>}
      {!error && rows.length === 0 && <div className="mt-6"><Empty icon={<BellIcon size={24} />} title="Nenhum aviso ainda" text="Quando alguém se interessar por um imóvel, uma visita estiver chegando ou uma tarefa atrasar, você vê aqui." /></div>}
      {Array.from(groups.entries()).map(([k, items]) => (
        <section key={k} aria-labelledby={`d-${k}`}>
          <h2 id={`d-${k}`} className="grp first-letter:uppercase">{k === today ? "Hoje" : k === yesterday ? "Ontem" : fmtDay(items[0].created_at)}</h2>
          <ul className="rows">
            {items.map((n) => {
              const Icon = icons[n.type] ?? BellIcon;
              return (
                <li key={n.id} className="row !items-start">
                  <span className={`thumb relative flex items-center justify-center !overflow-visible ${n.read_at ? "text-muted" : "!bg-strong text-[color:var(--c-strong-tx)]"}`}><Icon size={22} /></span>
                  <div className="min-w-0 pt-0.5">
                    {/* <a> comum: esta rota marca como lido, então não pode ser carregada antes do toque */}
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                    <h3 className={n.read_at ? "!font-medium text-tx2" : ""}><a href={`/app/notificacoes/abrir/${n.id}`} className="hit">{n.title}{!n.read_at && <span className="sr-only"> (novo)</span>}</a></h3>
                    {n.body && <p className="break-words">{n.body.replace(/ · /g, ", ")}</p>}
                  </div>
                  <span className="flex items-center gap-2 pt-1 text-[0.8125rem] leading-5 text-muted num">{fmtTime(n.created_at)}{!n.read_at && <i className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <Link href="/app/configuracoes#notificacoes" className="btn btn-sm btn-line mt-7">Escolher o que quero receber</Link>
    </div>
  );
}
