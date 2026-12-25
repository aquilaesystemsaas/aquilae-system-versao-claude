import { AgendaView } from "@/components/crm/agenda-view";
import { APP_SEL, TASK_SEL, toApps, toTasks } from "@/lib/agenda";
import { dayKey } from "@/lib/crm";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Agenda" };
export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const now = new Date();
  const mid = new Date(`${dayKey(now)}T00:00:00-03:00`).getTime();
  const [apps, late, open, done] = await Promise.all([
    supabase.from("appointments").select(APP_SEL).eq("organization_id", org).gte("starts_at", new Date(mid - 14 * 86400000).toISOString()).lte("starts_at", new Date(mid + 120 * 86400000).toISOString()).order("starts_at").limit(400),
    // o que já passou e continua sem resposta
    supabase.from("appointments").select(APP_SEL).eq("organization_id", org).eq("status", "scheduled").lt("starts_at", now.toISOString()).order("starts_at", { ascending: false }).limit(10),
    supabase.from("tasks").select(TASK_SEL).eq("organization_id", org).eq("status", "pending").order("due_at", { nullsFirst: false }).limit(100),
    supabase.from("tasks").select(TASK_SEL).eq("organization_id", org).eq("status", "done").order("completed_at", { ascending: false }).limit(8),
  ]);
  return (
    <>
      {(apps.error || open.error) && <p role="alert" className="py-2 bad">Alguns dados não carregaram. Atualize a página.</p>}
      <AgendaView apps={toApps(apps.data)} pending={toApps(late.data)} tasks={[...toTasks(open.data), ...toTasks(done.data)]} now={now.toISOString()} />
    </>
  );
}
