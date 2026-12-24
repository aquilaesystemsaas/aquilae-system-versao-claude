import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { completeness, imageUrl, propertyTypes, purposes, statuses } from "@/lib/properties";
import { formatBRL } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site-url";

export const metadata = { title: "Imóveis" };
export const dynamic = "force-dynamic";

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const sp = await searchParams;
  const ws = await getWorkspace();
  const supabase = await createClient();
  const sitePromise = supabase.from("sites").select("slug, is_published").eq("organization_id", ws.organization.id).maybeSingle();

  let query = supabase
    .from("properties")
    .select("*, property_images(storage_path, is_cover, position), property_features(feature_option_id)")
    .order("created_at", { ascending: false });
  if (sp.status && statuses[sp.status]) query = query.eq("status", sp.status);
  else query = query.neq("status", "archived");
  if (sp.q?.trim()) {
    const t = sp.q.trim().replace(/[%,()]/g, " ");
    query = query.or(`title.ilike.%${t}%,code.ilike.%${t}%,neighborhood.ilike.%${t}%,city.ilike.%${t}%`);
  }
  const [{ data: site }, { data: props, error }] = await Promise.all([sitePromise, query]);
  const siteBase = site ? `${getSiteUrl()}/s/${site.slug}` : null;

  const tabs = [["", "Ativos"], ["published", "Publicados"], ["draft", "Rascunhos"], ["sold", "Vendidos"], ["rented", "Alugados"], ["archived", "Arquivados"]];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Imóveis</h1>
          <p className="mt-1 text-muted">Cadastre e gerencie os imóveis que aparecem no seu site.</p>
        </div>
        <Link href="/app/imoveis/novo" className="btn btn-gold">+ Novo imóvel</Link>
      </div>

      <div className="mb-6 rounded-2xl bg-white p-5 text-sm ring-1 ring-line">
        <p className="font-semibold">Como o imóvel vai para o seu site</p>
        <p className="mt-1 text-muted">Você não precisa colocar nada no site à mão: ele mostra automaticamente os imóveis com a situação <strong className="text-ink">Publicado</strong>. Cadastre aqui, marque a declaração de direito de uso das fotos e clique em <strong className="text-ink">Salvar e publicar</strong>.
          {site && !site.is_published && <> Seu site ainda não está no ar: <Link href="/app/site" className="font-medium underline">publique em Meu site</Link>.</>}
          {site?.is_published && siteBase && <> Seu site: <a href={siteBase} target="_blank" rel="noopener noreferrer" className="font-medium underline">{siteBase}<span className="sr-only"> (nova aba)</span></a></>}
        </p>
      </div>

      <form className="mb-4 flex gap-3" role="search">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <label htmlFor="q" className="sr-only">Buscar imóveis</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Buscar por título, código, bairro ou cidade" className="field max-w-md" />
        <button className="btn btn-dark">Buscar</button>
      </form>
      <nav className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Filtrar por situação">
        {tabs.map(([k, l]) => (
          <Link key={k} href={k ? `/app/imoveis?status=${k}` : "/app/imoveis"}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm ${(sp.status ?? "") === k ? "bg-gold font-semibold text-ink" : "bg-white ring-1 ring-line hover:ring-gold"}`}>{l}</Link>
        ))}
      </nav>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os imóveis. Atualize a página.</p>}

      {!error && props?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl">{sp.q || sp.status ? "Nenhum imóvel encontrado" : "Cadastre seu primeiro imóvel"}</p>
          <p className="mx-auto mt-2 max-w-md text-muted">{sp.q || sp.status ? "Tente outra busca ou outro filtro." : "Leva poucos minutos: título, valor, endereço e fotos."}</p>
          {!sp.q && !sp.status && <Link href="/app/imoveis/novo" className="btn btn-dark mt-6">Cadastrar imóvel</Link>}
        </div>
      )}

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {props?.map((p) => {
          const imgs = ((p.property_images ?? []) as { storage_path: string; is_cover: boolean; position: number }[]).sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position);
          const cover = imgs[0];
          const st = statuses[p.status as string];
          const { score } = completeness({ ...p, photos: imgs.length, features: (p.property_features ?? []).length });
          const live = p.status === "published" && !!p.images_rights_confirmed_at && !!site?.is_published;
          const why = p.status !== "published" ? null : !p.images_rights_confirmed_at ? "Falta a declaração de direito de uso das imagens" : !site?.is_published ? "Seu site ainda não está publicado" : null;
          const price = p.purpose === "rent" ? p.rent_price : (p.sale_price ?? p.rent_price);
          return (
            <li key={p.id}>
              <Link href={`/app/imoveis/${p.id}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
                <div className="relative aspect-[4/3] bg-slate-100">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(cover.storage_path)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : <div className="flex h-full items-center justify-center text-sm text-muted">Sem foto</div>}
                  <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium ${st?.tone}`}>{st?.label}</span>
                  <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-paper">{p.code}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs uppercase tracking-wider text-muted">{propertyTypes[p.property_type as string]} · {purposes[p.purpose as string]}</p>
                  <h2 className="mt-1 line-clamp-2 font-semibold">{p.title}</h2>
                  <p className="mt-1 text-sm text-muted">{[p.neighborhood, p.city].filter(Boolean).join(", ") || "Endereço não informado"}</p>
                  <p className="mt-3 font-display text-2xl">{price ? formatBRL(Number(price)) : "Valor não informado"}{p.purpose === "rent" && price ? <span className="text-sm text-muted">/mês</span> : null}</p>
                  <p className="mt-2 text-sm text-muted">
                    {[p.bedrooms ? `${p.bedrooms} quartos` : null, p.bathrooms ? `${p.bathrooms} banh.` : null, p.parking_spaces ? `${p.parking_spaces} vagas` : null, p.total_area ? `${Number(p.total_area)} m²` : null].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-gold" style={{ width: `${score}%` }} /></div>
                    <span>Anúncio {score}%</span>
                  </div>
                </div>
              </Link>
              {p.status === "published" && (
                <p className="mt-2 px-1 text-sm">
                  {live && siteBase
                    ? <a href={`${siteBase}/imovel/${p.slug}`} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-800 underline">No ar no seu site · Ver<span className="sr-only"> (nova aba)</span></a>
                    : <span className="text-amber-800">Ainda não aparece no site: {why}.</span>}
                </p>
              )}
              {p.status !== "published" && p.status !== "archived" && <p className="mt-2 px-1 text-sm text-muted">Não aparece no site. Publique para exibir.</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
