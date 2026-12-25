import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

const TABLES = ["properties", "property_features", "contacts", "leads", "deals", "commissions", "rentals", "rental_payments", "activities", "tasks", "appointments", "property_interests", "sites"] as const;

/** Cópia dos dados da conta em JSON (portabilidade, LGPD). Só lê o que o próprio usuário já enxerga (RLS). */
export async function GET() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const [{ data: profile }, { data: organization }, ...rest] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", ws.userId).maybeSingle(),
    supabase.from("organizations").select("*").eq("id", org).maybeSingle(),
    ...TABLES.map((t) => supabase.from(t).select("*").eq("organization_id", org).range(0, 9999)),
  ]);
  const body: Record<string, unknown> = { exportado_em: new Date().toISOString(), perfil: profile, negocio: organization };
  TABLES.forEach((t, i) => { body[t] = (rest[i] as { data: unknown[] | null }).data ?? []; });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="aquilae-meus-dados-${day}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
