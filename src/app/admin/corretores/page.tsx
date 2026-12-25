import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ChevronRightIcon } from "@/components/icons";
import { Tag } from "@/components/tag";
import { ListSearch } from "@/components/ui/list-search";
import { Empty, PageHead } from "@/components/ui/page";
import { orgStatusLabels, subStatusLabels } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Corretores" };
const PAGE = 25;

type Row = { id: string; name: string; slug: string; status: string; created_at: string; owner_name: string | null; owner_email: string | null; plan_name: string | null; sub_status: string | null; trial_ends_at: string | null; properties_count: number; leads_count: number; site_slug: string | null; site_published: boolean; total_count: number };

export default async function BrokersPage({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80), page = Math.max(1, Math.floor(Number(sp.pagina) || 1));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_orgs", { p_search: q || null, p_limit: PAGE, p_offset: (page - 1) * PAGE });
  const rows = (data ?? []) as Row[], total = rows[0]?.total_count ?? 0, pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (p: number) => `/admin/corretores?${new URLSearchParams({ ...(q ? { q } : {}), pagina: String(p) })}`;
  return (
    <div className="narrow">
      <PageHead title="Corretores" note={`${total} ${total === 1 ? "conta" : "contas"}${q ? ` para “${q}”` : ""}`} />
      <ListSearch placeholder="Nome ou e-mail" />
      {error && <p role="alert" className="bad mt-4">Não foi possível carregar a lista. Atualize a página.</p>}
      {rows.length === 0 && !error && <div className="mt-5"><Empty title="Nenhuma conta aqui" text={q ? `Nada para “${q}”.` : "As contas novas aparecem nesta lista."} /></div>}
      <ul className="rows mt-2">
        {rows.map((r) => (
          <li key={r.id} className="row">
            <Avatar name={r.owner_name ?? r.name} size={48} />
            <div className="min-w-0">
              <h2 className="truncate"><Link href={`/admin/corretores/${r.id}`} className="hit">{r.name}</Link></h2>
              <p className="truncate">{r.owner_email}</p>
              <p className="truncate">{r.plan_name ?? "Sem plano"}, {(subStatusLabels[r.sub_status ?? ""] ?? "sem assinatura").toLowerCase()}. {r.properties_count} {r.properties_count === 1 ? "imóvel" : "imóveis"}, {r.leads_count} {r.leads_count === 1 ? "lead" : "leads"}</p>
              {r.status !== "active" && <p className="mt-1"><Tag tone="red">{orgStatusLabels[r.status] ?? r.status}</Tag></p>}
            </div>
            <span className="go"><ChevronRightIcon size={20} /></span>
          </li>
        ))}
      </ul>
      {pages > 1 && <nav aria-label="Páginas" className="mt-6 flex items-center justify-between gap-3">{page > 1 ? <Link className="btn btn-sm btn-line" href={href(page - 1)}>Anterior</Link> : <span />}<span className="text-tx2">{page} de {pages}</span>{page < pages ? <Link className="btn btn-sm btn-line" href={href(page + 1)}>Próxima</Link> : <span />}</nav>}
    </div>
  );
}
