import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { PropertyForm } from "@/components/property-form";
import { emptyProperty } from "@/lib/properties";

export const metadata = { title: "Novo imóvel" };

export default async function NewPropertyPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: features } = await supabase.from("property_feature_options").select("id, name, category").eq("is_active", true).order("category").order("name");
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/app/imoveis" className="text-sm text-muted hover:text-ink">← Imóveis</Link>
      <h1 className="mb-8 mt-2 font-display text-3xl">Novo imóvel</h1>
      <PropertyForm orgId={ws.organization.id} propertyId={null} initial={emptyProperty} features={features ?? []} photos={[]} status="draft" />
    </div>
  );
}
