import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { completeness, imageUrl, propertyTypes, purposes, statuses } from "@/lib/properties";
import { formatBRL } from "@/lib/utils";

export const metadata = { title: "Imóveis" };
export const dynamic = "force-dynamic";

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const sp = await searchParams;
  await getWorkspace();
  const supabase = await createClient();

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
  const { data: props, error } = await query;

  const tabs = [["", "Ativos"], ["published", "Publicados"], ["draft", "Rascunhos"], ["sold", "Vendidos"], ["rented", "Alugados"], ["archived", "Arquivados"]];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Imóveis</h1>
          <p className="mt-1 text-muted">Cadastre e gerencie os imóveis que aparecem no seu site.</p>
        </div>
        <Link href="/app/imoveis/novo" className="btn btn-gold">+ Novo imóvel</Link>
      </div>

      <form className="mb-4 flex gap-3" role="search">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <label htmlFor="q" className="sr-only">Buscar imóveis</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Buscar por título, código, bairro ou cidade" className="field max-w-md" />
        <button className="btn btn-dark">Buscar</button>
      </form>
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filtrar por situação">
        {tabs.map(([k, l]) => (
          <Link key={k} href={k ? `/app/imoveis?status=${k}` : "/app/imoveis"}
            className={`rounded-full px-4 py-1.5 text-sm ${(sp.status ?? "") === k ? "bg-ink text-paper" : "bg-white ring-1 ring-line hover:ring-gold"}`}>{l}</Link>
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
          const price = p.purpose === "rent" ? p.rent_price : (p.sale_price ?? p.rent_price);
          return (
            <li key={p.id}>
              <Link href={`/app/imoveis/${p.id}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
                <div className="relative aspect-[4/3] bg-stone-100">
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
            </li>
          );
        })}
      </ul>
    </div>
  );
}
