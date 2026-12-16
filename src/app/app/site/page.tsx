import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { SiteForm } from "@/components/site-form";
import { getSiteUrl } from "@/lib/site-url";
import type { Site } from "@/lib/site";

export const metadata = { title: "Meu site" };
export const dynamic = "force-dynamic";

export default async function MySitePage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: site } = await supabase.from("sites").select("*").eq("organization_id", ws.organization.id).maybeSingle();
  if (!site) return <div className="mx-auto max-w-3xl"><p>Nenhum site encontrado para esta conta.</p></div>;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl">Meu site</h1>
      <p className="mb-8 mt-1 text-muted">Configure as informações, a aparência e publique o site que seus clientes vão acessar.</p>
      <SiteForm orgId={ws.organization.id} site={site as Site} siteUrl={getSiteUrl()} />
    </div>
  );
}
