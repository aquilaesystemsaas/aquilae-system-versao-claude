import Link from "next/link";
import { notFound } from "next/navigation";
import { SendIcon } from "@/components/icons";
import { PropertyForm } from "@/components/property-form";
import { StatusActions } from "@/components/property-status-actions";
import { ShareLink } from "@/components/share-link";
import { PageHead } from "@/components/ui/page";
import { moneyFrom } from "@/lib/money";
import { emptyProperty, stepKeys, type PropertyInput } from "@/lib/properties";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Editar imóvel" };
export const dynamic = "force-dynamic";

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export default async function EditPropertyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ etapa?: string }> }) {
  const [{ id }, { etapa }] = await Promise.all([params, searchParams]);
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
    sale_price: moneyFrom(p.sale_price), rent_price: moneyFrom(p.rent_price), condo_fee: moneyFrom(p.condo_fee), iptu: moneyFrom(p.iptu),
    total_area: str(p.total_area), built_area: str(p.built_area),
    bedrooms: str(p.bedrooms), suites: str(p.suites), bathrooms: str(p.bathrooms), parking_spaces: str(p.parking_spaces),
    zip_code: str(p.zip_code), state: str(p.state), city: str(p.city), neighborhood: str(p.neighborhood),
    street: str(p.street), number: str(p.number), complement: str(p.complement),
    show_exact_address: !!p.show_exact_address, description: str(p.description), video_url: str(p.video_url),
    is_featured: !!p.is_featured, images_rights: !!p.images_rights_confirmed_at, feature_ids: (feats ?? []).map((f) => f.feature_option_id as string),
  };
  const live = p.status === "published" && Boolean(p.images_rights_confirmed_at) && Boolean(site?.is_published);
  const url = site ? `/s/${site.slug}/imovel/${p.slug}` : "";
  const why = p.status !== "published" ? null : !p.images_rights_confirmed_at ? "Falta confirmar, em Fotos, que você pode usar as imagens." : !site?.is_published ? "Seu site ainda não está no ar." : null;

  return (
    <>
      <PageHead back={{ href: "/app/imoveis", label: "Imóveis" }} title={p.title} note={[p.code, p.neighborhood].filter(Boolean).join(", ")}
        actions={<><StatusActions key={p.status} id={id} status={p.status as string} title={p.title} />{live && <><ShareLink url={url} title={p.title} className="btn btn-sm btn-gold"><SendIcon size={17} strokeWidth={2} />Divulgar</ShareLink><a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-line"><span>Ver<span className="sr-only sm:not-sr-only"> no site</span></span></a></>}</>} />
      {why && <p className="-mt-1 mb-4 text-tx2">Ainda não aparece no site. {why} {!site?.is_published && <Link href="/app/site" className="font-semibold text-tx underline underline-offset-4">Publicar meu site</Link>}</p>}
      <PropertyForm orgId={ws.organization.id} propertyId={id} initial={initial} features={options ?? []} photos={(photos ?? []) as never} status={p.status as string} start={Math.max(0, stepKeys.indexOf(etapa ?? ""))} />
    </>
  );
}
