import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Workspace = {
  userId: string;
  fullName: string;
  termsAccepted: boolean;
  role: string;
  organization: { id: string; name: string; slug: string; status: string };
  subscription: { status: string; trial_ends_at: string | null; plan_name: string | null } | null;
};

type SubRow = { status: string; trial_ends_at: string | null; plan: { name: string } | { name: string }[] | null };

/**
 * Carrega usuário, organização e assinatura. O acesso real é garantido pelo RLS do banco.
 * Memorizado por requisição (React cache): layout e página chamam, mas o banco só é consultado uma vez.
 * Depois de validar o usuário, as consultas rodam juntas (organização + assinatura em uma só).
 */
export const getWorkspace = cache(async (): Promise<Workspace> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: membership, error: mErr }, { data: profile }] = await Promise.all([
    supabase
      .from("memberships")
      .select("role, organization:organizations(id, name, slug, status, subscription:subscriptions(status, trial_ends_at, plan:plans(name)))")
      .eq("user_id", user.id)
      .order("created_at")
      .limit(1)
      .maybeSingle(),
    supabase.from("profiles").select("full_name, terms_accepted_at").eq("id", user.id).maybeSingle(),
  ]);

  // Plano B: se a consulta combinada falhar, usa as consultas separadas (mais lentas, mas seguras).
  if (mErr) return legacyWorkspace(supabase, user.id, user.email ?? null);

  const org = membership?.organization as unknown as (Workspace["organization"] & { subscription: SubRow | SubRow[] | null }) | null;
  if (!membership || !org) redirect("/login?erro=sem-organizacao");
  const { subscription, ...organization } = org;
  const sub = Array.isArray(subscription) ? subscription[0] ?? null : subscription;
  const plan = sub ? (Array.isArray(sub.plan) ? sub.plan[0] : sub.plan) : null;

  return {
    userId: user.id,
    fullName: profile?.full_name ?? user.email ?? "Corretor",
    termsAccepted: Boolean(profile?.terms_accepted_at),
    role: membership.role as string,
    organization,
    subscription: sub ? { status: sub.status, trial_ends_at: sub.trial_ends_at ?? null, plan_name: plan?.name ?? null } : null,
  };
});

async function legacyWorkspace(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, email: string | null): Promise<Workspace> {
  const { data: membership } = await supabase
    .from("memberships")
    .select("role, organization:organizations(id, name, slug, status)")
    .eq("user_id", userId)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  const organization = membership?.organization as unknown as Workspace["organization"] | null;
  if (!membership || !organization) redirect("/login?erro=sem-organizacao");
  const [{ data: profile }, { data: sub }] = await Promise.all([
    supabase.from("profiles").select("full_name, terms_accepted_at").eq("id", userId).maybeSingle(),
    supabase.from("subscriptions").select("status, trial_ends_at, plan:plans(name)").eq("organization_id", organization.id).maybeSingle(),
  ]);
  return {
    userId,
    fullName: profile?.full_name ?? email ?? "Corretor",
    termsAccepted: Boolean(profile?.terms_accepted_at),
    role: membership.role as string,
    organization,
    subscription: sub ? { status: sub.status as string, trial_ends_at: (sub.trial_ends_at as string | null) ?? null, plan_name: ((sub.plan as unknown as { name: string } | null)?.name) ?? null } : null,
  };
}
