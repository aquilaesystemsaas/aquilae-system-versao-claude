import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { GlobeIcon } from "@/components/icons";
import { SiteForm } from "@/components/site-form";
import { Empty, PageHead } from "@/components/ui/page";
import { getSiteUrl } from "@/lib/site-url";
import type { Site } from "@/lib/site";

export const metadata = { title: "Meu site" };
export const dynamic = "force-dynamic";

export default async function MySitePage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: site } = await supabase.from("sites").select("*").eq("organization_id", ws.organization.id).maybeSingle();
  if (!site) return <Empty icon={<GlobeIcon size={24} />} title="Nenhum site nesta conta" text="Fale com o suporte pela Ajuda para ativarmos o seu." />;
  return (
    <>
      <PageHead title="Meu site" />
      <SiteForm orgId={ws.organization.id} site={site as Site} siteUrl={getSiteUrl()} />
    </>
  );
}
