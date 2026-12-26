import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { greeting } from "@/lib/crm";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  // Conta de administrador usa só a tela de administração, não o painel de corretor.
  const { data: adminRow } = await supabase.from("admin_users").select("role").maybeSingle();
  if (adminRow) redirect("/admin");
  const [ws, { count }, { count: valuations }, { count: unread }, { count: late }] = await Promise.all([
    getWorkspace(),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("property_submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    supabase.from("rentals_view").select("id", { count: "exact", head: true }).eq("status", "active").lt("days_to_due", 0),
  ]);
  if (!ws.termsAccepted) redirect("/aceitar-termos");
  const entering = (await cookies()).get("aq_entra")?.value === "1"; // acabou de fazer login
  return (
    <AppShell ws={ws} entering={entering} counts={{ leads: count ?? 0, valuations: valuations ?? 0, rentals: late ?? 0 }} unread={unread ?? 0} hello={`${greeting(new Date())}, ${ws.fullName.split(" ")[0]}`}>
      {children}
    </AppShell>
  );
}
