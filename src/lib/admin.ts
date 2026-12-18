import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminRole = "superadmin" | "finance" | "support";
export const adminRoleLabels: Record<AdminRole, string> = { superadmin: "Administrador geral", finance: "Financeiro", support: "Suporte" };

/** Só entra quem está na tabela admin_users. Para todos os outros a página simplesmente não existe. */
export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data } = await supabase.from("admin_users").select("role").eq("user_id", user.id).maybeSingle();
  if (!data) notFound();
  return { userId: user.id, email: user.email ?? "", role: data.role as AdminRole };
});

export const can = {
  suspend: (r: AdminRole) => r === "superadmin" || r === "support",
  billing: (r: AdminRole) => r === "superadmin" || r === "finance",
};

export const subStatusLabels: Record<string, string> = { trialing: "Em teste", active: "Ativa", past_due: "Pagamento pendente", canceled: "Cancelada", expired: "Expirada", suspended: "Suspensa", incomplete: "Incompleta" };
export const orgStatusLabels: Record<string, string> = { active: "Ativa", suspended: "Suspensa", canceled: "Cancelada" };
