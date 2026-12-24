import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { contactKinds, fmtShortDate, contactTones, type ContactKind } from "@/lib/crm";

export const metadata = { title: "Contatos" };
export const dynamic = "force-dynamic";
const PAGE = 50;

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ q?: string; tipo?: string; pagina?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const kind = sp.tipo && sp.tipo in contactKinds ? (sp.tipo as ContactKind) : null;
  const page = Math.max(1, Math.min(200, parseInt(sp.pagina ?? "1", 10) || 1));
  const supabase = await createClient();

  let query = supabase.from("contacts").select("id, full_name, kind, phone, whatsapp, email, city, state, tags, created_at", { count: "exact" })
    .eq("organization_id", ws.organization.id).order("full_name").range((page - 1) * PAGE, page * PAGE - 1);
  if (kind) query = query.eq("kind", kind);
  if (q) {
    const s = q.replace(/[%,()*\\"']/g, " ").trim();
    if (s) query = query.or(`full_name.ilike.%${s}%,phone.ilike.%${s}%,whatsapp.ilike.%${s}%,email.ilike.%${s}%`);
  }
  const { data: rows, count, error } = await query;
  const total = count ?? 0;
  const href = (p: number) => `/app/contatos?${new URLSearchParams({ ...(q ? { q } : {}), ...(kind ? { tipo: kind } : {}), ...(p > 1 ? { pagina: String(p) } : {}) }).toString()}`;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Contatos</h1>
          <p className="mt-1 text-muted">Clientes, proprietários e parceiros, com todo o histórico de conversa em um lugar só.</p>
        </div>
        <Link href="/app/contatos/novo" className="btn btn-gold">+ Novo contato</Link>
      </div>

      <form role="search" method="get" className="mt-6 grid gap-3 sm:grid-cols-[1fr_12rem_auto]">
        <div><label htmlFor="q" className="sr-only">Buscar por nome, telefone ou e-mail</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar por nome, telefone ou e-mail" className="field" /></div>
        <div><label htmlFor="tipo" className="sr-only">Tipo de contato</label>
          <select id="tipo" name="tipo" defaultValue={kind ?? ""} className="field"><option value="">Todos os tipos</option>{Object.entries(contactKinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <button className="btn btn-dark">Buscar</button>
      </form>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os contatos.</p>}
      {!error && total === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-2xl">{q || kind ? "Nenhum contato encontrado" : "Nenhum contato ainda"}</p>
          <p className="mx-auto mt-2 max-w-md text-muted">{q || kind ? "Tente outro nome ou limpe o filtro." : "Cadastre quem você atende, ou salve um lead como contato para guardar o histórico."}</p>
        </div>
      )}
      <ul className="mt-6 space-y-2">
        {(rows ?? []).map((c) => (
          <li key={c.id}>
            <Link href={`/app/contatos/${c.id}`} className="panel flex items-center gap-3.5 p-4 transition-colors hover:border-gold">
              <Avatar name={c.full_name} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.full_name} <Tag tone={contactTones[c.kind as ContactKind]} className="ml-1">{contactKinds[c.kind as ContactKind] ?? c.kind}</Tag></p>
                <p className="truncate text-sm text-muted">{[c.whatsapp ?? c.phone, c.email, [c.city, c.state].filter(Boolean).join("/")].filter(Boolean).join(" · ") || "Sem dados de contato"}</p>
                {(c.tags as string[] | null)?.length ? <p className="mt-1 text-xs text-muted">{(c.tags as string[]).map((t) => `#${t}`).join("  ")}</p> : null}
              </div>
              <span className="hidden shrink-0 text-xs text-muted sm:block">desde {fmtShortDate(c.created_at as string)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {total > PAGE && (
        <nav aria-label="Páginas" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={href(page - 1)} className="btn btn-ghost-dark !py-2">← Anterior</Link> : <span />}
          <span className="text-muted">Página {page} de {Math.ceil(total / PAGE)} · {total} contatos</span>
          {page * PAGE < total ? <Link href={href(page + 1)} className="btn btn-ghost-dark !py-2">Próxima →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
