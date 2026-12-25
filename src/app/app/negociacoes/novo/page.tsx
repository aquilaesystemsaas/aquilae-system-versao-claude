import { PageHead } from "@/components/ui/page";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { DealForm, type DealPropertyOption } from "@/components/crm/deal-form";

export const metadata = { title: "Nova negociação" };
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function NewDealPage({ searchParams }: { searchParams: Promise<{ contato?: string; imovel?: string; lead?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const supabase = await createClient();
  const org = ws.organization.id;
  const [{ data: contacts }, { data: props }, { data: stages }] = await Promise.all([
    supabase.from("contacts").select("id, full_name").eq("organization_id", org).order("full_name").limit(500),
    supabase.from("properties").select("id, code, title, sale_price, rent_price, purpose").eq("organization_id", org).in("status", ["published", "draft", "hidden"]).order("code").limit(500),
    supabase.from("deal_stages").select("id, name").eq("organization_id", org).eq("kind", "open").order("position"),
  ]);
  const ok = (v?: string) => (v && UUID.test(v) ? v : "");
  const options: DealPropertyOption[] = (props ?? []).map((p) => ({ id: p.id, label: `${p.code}, ${p.title}`, sale: p.sale_price != null ? Number(p.sale_price) : null, rent: p.rent_price != null ? Number(p.rent_price) : null }));
  const rent = (props ?? []).find((p) => p.id === sp.imovel)?.purpose === "rent";
  return (
    <div className="narrow">
      <PageHead back={{ href: "/app/negociacoes", label: "Negociações" }} title="Nova negociação" note="Escolha o cliente e o imóvel. O valor vem sozinho." />
      <DealForm
        v={{ title: "", deal_type: rent ? "rent" : "sale", contact_id: ok(sp.contato), property_id: ok(sp.imovel), value: "", expected: "", notes: "", lead_id: ok(sp.lead) }}
        contacts={(contacts ?? []).map((c) => ({ id: c.id, label: c.full_name }))} properties={options}
        stages={(stages ?? []) as { id: string; name: string }[]} submitLabel="Criar negociação"
      />
    </div>
  );
}
