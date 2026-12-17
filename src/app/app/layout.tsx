import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { count } = await supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new");
  const { count: valuations } = await supabase.from("property_submissions").select("id", { count: "exact", head: true }).eq("status", "new");
  return <AppShell ws={ws} newLeads={count ?? 0} newValuations={valuations ?? 0}>{children}</AppShell>;
}
