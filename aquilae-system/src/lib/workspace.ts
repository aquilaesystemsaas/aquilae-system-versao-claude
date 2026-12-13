import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Workspace = {
  userId: string;
  fullName: string;
  role: string;
  organization: { id: string; name: string; slug: string; status: string };
  subscription: { status: string; trial_ends_at: string | null; plan_name: string | null } | null;
};

/** Carrega usuário, organização e assinatura. O acesso real é garantido pelo RLS do banco. */
export async function getWorkspace(): Promise<Workspace> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("memberships")
    .select("role, organization:organizations(id, name, slug, status)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  const organization = membership?.organization as unknown as Workspace["organization"] | null;
  if (!membership || !organization) redirect("/login?erro=sem-organizacao");

  const [{ data: profile }, { data: sub }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("subscriptions")
      .select("status, trial_ends_at, plan:plans(name)")
      .eq("organization_id", organization.id)
      .maybeSingle(),
  ]);

  return {
    userId: user.id,
    fullName: profile?.full_name ?? user.email ?? "Corretor",
    role: membership.role as string,
    organization,
    subscription: sub
      ? {
          status: sub.status as string,
          trial_ends_at: (sub.trial_ends_at as string | null) ?? null,
          plan_name: ((sub.plan as unknown as { name: string } | null)?.name) ?? null,
        }
      : null,
  };
}
