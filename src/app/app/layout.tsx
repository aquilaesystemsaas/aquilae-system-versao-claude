import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  // Conta de administrador usa só a tela de administração, não o painel de corretor.
  const { data: adminRow } = await supabase.from("admin_users").select("role").maybeSingle();
  if (adminRow) redirect("/admin");
  const [ws, { count }, { count: valuations }, { count: unread }] = await Promise.all([
    getWorkspace(),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("property_submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
  ]);
  if (!ws.termsAccepted) redirect("/aceitar-termos");
  return <AppShell ws={ws} newLeads={count ?? 0} newValuations={valuations ?? 0} unread={unread ?? 0}>{children}</AppShell>;
}
