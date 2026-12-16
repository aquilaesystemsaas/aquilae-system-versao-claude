import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { PropertyForm } from "@/components/property-form";
import { StatusActions } from "@/components/property-status-actions";
import { getSiteUrl } from "@/lib/site-url";
import { emptyProperty, statuses, type PropertyInput } from "@/lib/properties";

export const metadata = { title: "Editar imóvel" };
export const dynamic = "force-dynamic";

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();

  const { data: site } = await supabase.from("sites").select("slug, is_published").eq("organization_id", ws.organization.id).maybeSingle();
  const [{ data: p }, { data: photos }, { data: feats }, { data: options }] = await Promise.all([
    supabase.from("properties").select("*").eq("id", id).maybeSingle(),
    supabase.from("property_images").select("id, storage_path, is_cover, position, alt_text").eq("property_id", id).order("position"),
    supabase.from("property_features").select("feature_option_id").eq("property_id", id),
    supabase.from("property_feature_options").select("id, name, category").eq("is_active", true).order("category").order("name"),
  ]);
  if (!p || p.organization_id !== ws.organization.id) notFound();

  const initial: PropertyInput = {
    ...emptyProperty,
    title: p.title, property_type: p.property_type, purpose: p.purpose,
    sale_price: str(p.sale_price), rent_price: str(p.rent_price), condo_fee: str(p.condo_fee), iptu: str(p.iptu),
    total_area: str(p.total_area), built_area: str(p.built_area),
    bedrooms: str(p.bedrooms), suites: str(p.suites), bathrooms: str(p.bathrooms), parking_spaces: str(p.parking_spaces),
    zip_code: str(p.zip_code), state: str(p.state), city: str(p.city), neighborhood: str(p.neighborhood),
    street: str(p.street), number: str(p.number), complement: str(p.complement),
    show_exact_address: !!p.show_exact_address, description: str(p.description), video_url: str(p.video_url),
    is_featured: !!p.is_featured, images_rights: !!p.images_rights_confirmed_at, feature_ids: (feats ?? []).map((f) => f.feature_option_id as string),
  };
  const st = statuses[p.status as string];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/app/imoveis" className="text-sm text-muted hover:text-ink">← Imóveis</Link>
      <div className="mb-8 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl">{p.title}</h1>
        <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-paper">{p.code}</span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${st?.tone}`}>{st?.label}</span>
        <div className="ml-auto"><StatusActions id={id} status={p.status as string} /></div>
      </div>
      <p className="mb-6 rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-line">
        {p.status === "published" && p.images_rights_confirmed_at && site?.is_published
          ? <>Este imóvel está <strong>no ar no seu site</strong>. <a className="font-medium underline" href={`${getSiteUrl()}/s/${site.slug}/imovel/${p.slug}`} target="_blank" rel="noopener noreferrer">Ver página do imóvel<span className="sr-only"> (nova aba)</span></a></>
          : <>Este imóvel <strong>ainda não aparece no site</strong>. Para aparecer: situação <strong>Publicado</strong> (botão &quot;Salvar e publicar&quot; na última etapa), declaração de direito das imagens marcada{site && !site.is_published ? <>, e o site publicado em <a className="font-medium underline" href="/app/site">Meu site</a></> : null}.</>}
      </p>
      <PropertyForm orgId={ws.organization.id} propertyId={id} initial={initial} features={options ?? []} photos={(photos ?? []) as never} status={p.status as string} />
    </div>
  );
}
