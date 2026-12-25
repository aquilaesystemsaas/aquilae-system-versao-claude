import { NewLeadForm } from "@/components/crm/new-lead-form";
import { PageHead } from "@/components/ui/page";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Novo lead" };
export const dynamic = "force-dynamic";

export default async function NewLeadPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: sources } = await supabase.from("lead_sources").select("key, name").eq("organization_id", ws.organization.id).eq("is_active", true).order("position");
  return <div className="narrow"><PageHead back={{ href: "/app/leads", label: "Leads" }} title="Novo lead" note="Com todos os detalhes: de onde veio, o que procura e o que pediu." /><NewLeadForm sources={(sources ?? []) as { key: string; name: string }[]} /></div>;
}
