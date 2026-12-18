import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const [ws, { count }, { count: valuations }, { data: adminRow }] = await Promise.all([
    getWorkspace(),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("property_submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("admin_users").select("role").maybeSingle(),
  ]);
  return <AppShell ws={ws} newLeads={count ?? 0} newValuations={valuations ?? 0} isAdmin={Boolean(adminRow)}>{children}</AppShell>;
}
