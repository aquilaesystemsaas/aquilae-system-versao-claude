import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { orgStatusLabels, subStatusLabels } from "@/lib/admin";

export const metadata: Metadata = { title: "Corretores" };
const PAGE = 25;

type Row = { id: string; name: string; slug: string; status: string; created_at: string; owner_name: string | null; owner_email: string | null; plan_name: string | null; sub_status: string | null; trial_ends_at: string | null; properties_count: number; leads_count: number; site_slug: string | null; site_published: boolean; total_count: number };

export default async function BrokersPage({ searchParams }: { searchParams: Promise<{ q?: string; p?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Math.floor(Number(sp.p) || 1));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_orgs", { p_search: q || null, p_limit: PAGE, p_offset: (page - 1) * PAGE });
  const rows = (data ?? []) as Row[];
  const total = rows[0]?.total_count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (p: number) => `/admin/corretores?${new URLSearchParams({ ...(q ? { q } : {}), p: String(p) })}`;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Corretores</h1>
        <p className="mt-1 text-muted">{total} {total === 1 ? "conta" : "contas"}{q ? ` para “${q}”` : ""}.</p>
      </div>
      <form className="flex max-w-lg gap-2" role="search">
        <label htmlFor="q" className="sr-only">Buscar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Nome ou e-mail" className="field" maxLength={80} />
        <button className="btn btn-dark">Buscar</button>
      </form>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar a lista.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/corretores/${r.id}`} className="lift grid gap-2 rounded-2xl border border-line bg-white p-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-center md:p-5">
              <div className="min-w-0">
                <p className="truncate font-medium">{r.name}</p>
                <p className="truncate text-sm text-muted">{r.owner_email}</p>
              </div>
              <p className="text-sm">{r.plan_name ?? "Sem plano"}<span className="text-muted"> · {subStatusLabels[r.sub_status ?? ""] ?? "—"}</span></p>
              <p className="text-sm text-muted">{r.properties_count} imóveis · {r.leads_count} leads</p>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${r.status === "active" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{orgStatusLabels[r.status] ?? r.status}</span>
            </Link>
          </li>
        ))}
        {rows.length === 0 && !error && <li className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">Nenhuma conta encontrada.</li>}
      </ul>
      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-between text-sm">
          {page > 1 ? <Link className="btn btn-dark !py-2" href={href(page - 1)}>← Anterior</Link> : <span />}
          <span className="text-muted">Página {page} de {pages}</span>
          {page < pages ? <Link className="btn btn-dark !py-2" href={href(page + 1)}>Próxima →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
