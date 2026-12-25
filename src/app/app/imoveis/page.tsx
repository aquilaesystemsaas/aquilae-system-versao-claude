import Link from "next/link";
import { BuildingIcon, PlusIcon, SendIcon } from "@/components/icons";
import { ShareLink } from "@/components/share-link";
import { CreateButton } from "@/components/shell/create-button";
import { ListSearch } from "@/components/ui/list-search";
import { Empty, PageHead } from "@/components/ui/page";
import { coverOf } from "@/lib/photos";
import { completeness, statuses } from "@/lib/properties";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Imóveis" };
export const dynamic = "force-dynamic";

const tabs: [string, string][] = [["", "Todos"], ["published", "Publicados"], ["draft", "Rascunhos"], ["hidden", "Ocultos"], ["sold", "Vendidos"], ["rented", "Alugados"], ["archived", "Arquivados"]];

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const sp = await searchParams;
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const q = (sp.q ?? "").trim().slice(0, 80), status = sp.status && statuses[sp.status] ? sp.status : "";

  let query = supabase.from("properties").select("*, property_images(storage_path, is_cover, position), property_features(feature_option_id)").eq("organization_id", org).order("created_at", { ascending: false }).limit(300);
  query = status ? query.eq("status", status) : query.neq("status", "archived");
  if (q) { const t = q.replace(/[%,()*\\"']/g, " ").trim(); if (t) query = query.or(`title.ilike.%${t}%,code.ilike.%${t}%,neighborhood.ilike.%${t}%,city.ilike.%${t}%`); }
  const [{ data: site }, { data: props, error }, { data: hits }, { count: total }] = await Promise.all([
    supabase.from("sites").select("slug, is_published").eq("organization_id", org).maybeSingle(), query,
    supabase.from("leads").select("property_id").eq("organization_id", org).not("property_id", "is", null).neq("status", "spam").limit(3000),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("organization_id", org),
  ]);
  const people = new Map<string, number>();
  (hits ?? []).forEach((h) => people.set(h.property_id as string, (people.get(h.property_id as string) ?? 0) + 1));
  const base = site?.is_published ? `/s/${site.slug}` : null;
  const online = (props ?? []).filter((p) => p.status === "published" && p.images_rights_confirmed_at && base).length;
  const href = (k: string) => { const n = new URLSearchParams(); if (q) n.set("q", q); if (k) n.set("status", k); return `/app/imoveis${n.size ? `?${n}` : ""}`; };

  return (
    <>
      <PageHead title="Imóveis" note={total ? (!status && !q ? `${online === 1 ? "1 no seu site" : `${online} no seu site`}, ${total} no total` : `${props?.length ?? 0} ${props?.length === 1 ? "encontrado" : "encontrados"}`) : undefined}
        actions={total ? <CreateButton seed={{ kind: "property" }} className="btn btn-sm btn-line"><PlusIcon size={18} />Novo</CreateButton> : undefined} />
      {site && !site.is_published && Boolean(total) && <p className="-mt-1 mb-4 text-tx2">Seu site ainda não está no ar, então ninguém vê estes imóveis. <Link href="/app/site" className="font-semibold text-tx underline underline-offset-4">Publicar meu site</Link></p>}
      {error && <p role="alert" className="bad">Não foi possível carregar os imóveis. Atualize a página.</p>}
      {!error && !total ? (
        <Empty icon={<BuildingIcon size={24} />} title="Cadastre seu primeiro imóvel" text="Nome, valor e fotos já bastam para divulgar. Leva poucos minutos."><CreateButton seed={{ kind: "property" }} className="btn btn-gold"><PlusIcon size={19} />Novo imóvel</CreateButton></Empty>
      ) : (
        <>
          <div className="lg:max-w-[30rem]"><ListSearch placeholder="Nome, código, bairro ou cidade" /></div>
          <nav aria-label="Situação" className="opts opts-x mb-3 mt-3 lg:mb-5">{tabs.map(([k, l]) => <Link key={k} href={href(k)} className="opt !min-h-10 !text-sm" aria-current={status === k ? "page" : undefined}>{l}</Link>)}</nav>
          {!error && props?.length === 0 && <Empty title="Nenhum imóvel aqui" text={q ? `Nada para “${q}”.` : "Nenhum imóvel nessa situação."} />}
        </>
      )}
      <ul className="rows [&>li+li]:before:!left-[7.625rem] sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-7 xl:grid-cols-3 sm:[&>li]:before:hidden">
        {props?.map((p) => {
          const imgs = (p.property_images ?? []) as unknown[], cover = coverOf(imgs), st = statuses[p.status as string];
          const { score, tips } = completeness({ ...p, photos: imgs.length, features: (p.property_features ?? []).length });
          const live = Boolean(base) && p.status === "published" && Boolean(p.images_rights_confirmed_at);
          const price = p.purpose === "rent" ? p.rent_price : p.sale_price ?? p.rent_price, n = people.get(p.id) ?? 0;
          const specs = [p.neighborhood ?? p.city, p.bedrooms ? `${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}` : null, p.total_area ? `${Number(p.total_area)} m²` : null].filter(Boolean).join(", ");
          return (
            <li key={p.id} className="zoom-img grid grid-cols-[6.75rem_minmax(0,1fr)] gap-x-3.5 py-3.5 sm:block sm:py-0">
              <div className="relative h-[5.5rem] overflow-hidden rounded-2xl bg-alt sm:h-auto sm:aspect-[16/10] sm:rounded-3xl">
                {cover
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-muted"><BuildingIcon size={26} /></span>}
              </div>
              <div className="min-w-0 self-center sm:mt-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="line-clamp-2 text-base font-semibold leading-snug tracking-[-0.012em]"><Link href={`/app/imoveis/${p.id}`} className="hit">{p.title}</Link></h2>
                  {live && <ShareLink url={`${base}/imovel/${p.slug}`} title={p.title} label={`Divulgar ${p.title}`} className="wa up -mt-1 hidden sm:inline-flex"><SendIcon size={18} /></ShareLink>}
                </div>
                <p className="num mt-0.5 font-semibold">{price ? <>{formatBRLTile(Number(price))}{p.purpose === "rent" && <span className="font-medium text-tx2"> por mês</span>}</> : <span className="font-medium text-tx2">Sem valor</span>}</p>
                <p className="truncate text-sm text-tx2">{specs || p.code}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] leading-5 text-tx2"><i className={`h-[7px] w-[7px] flex-none rounded-full ${live ? "bg-[color:var(--c-green-tx)]" : p.status === "sold" || p.status === "rented" ? "bg-gold" : "bg-[color:var(--c-line2)]"}`} /><span className="truncate">{live ? "No site" : p.status === "published" ? (!base ? "Aguardando o site" : "Falta confirmar as fotos") : st?.label}{n > 0 ? `, ${n} ${n === 1 ? "interessado" : "interessados"}` : p.status === "draft" && tips[0] ? `, ${score}% pronto` : ""}</span></p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
