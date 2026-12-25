import { PropertyForm } from "@/components/property-form";
import { PageHead } from "@/components/ui/page";
import { emptyProperty } from "@/lib/properties";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Novo imóvel" };

export default async function NewPropertyPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: features } = await supabase.from("property_feature_options").select("id, name, category").eq("is_active", true).order("category").order("name");
  return (
    <>
      <PageHead back={{ href: "/app/imoveis", label: "Imóveis" }} title="Novo imóvel" note="Comece pelo nome e o valor. O resto dá para completar depois." />
      <PropertyForm orgId={ws.organization.id} propertyId={null} initial={emptyProperty} features={features ?? []} photos={[]} status="draft" />
    </>
  );
}
