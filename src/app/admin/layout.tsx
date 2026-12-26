import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin-shell";
import { adminRoleLabels, requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: { default: "Administração", template: "%s, Administração" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin();
  const supabase = await createClient();
  const { count } = await supabase.from("privacy_requests").select("id", { count: "exact", head: true }).in("status", ["open", "in_progress"]);
  const entering = (await cookies()).get("aq_entra")?.value === "1"; // acabou de fazer login
  return <AdminShell role={adminRoleLabels[a.role]} email={a.email} open={count ?? 0} entering={entering}>{children}</AdminShell>;
}
