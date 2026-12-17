import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { NewLeadForm } from "@/components/crm/new-lead-form";

export const metadata = { title: "Novo lead" };
export const dynamic = "force-dynamic";

export default async function NewLeadPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: sources } = await supabase.from("lead_sources").select("key, name").eq("organization_id", ws.organization.id).eq("is_active", true).order("position");
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/app/leads" className="text-sm text-muted underline">← Voltar ao funil</Link>
      <h1 className="mt-3 font-display text-3xl">Novo lead</h1>
      <p className="mb-6 mt-1 text-muted">Para quem chegou por Instagram, indicação, placa, telefone ou qualquer outro lugar fora do seu site.</p>
      <NewLeadForm sources={(sources ?? []) as { key: string; name: string }[]} />
    </div>
  );
}
