import Link from "next/link";
import { Fragment } from "react";
import { Avatar } from "@/components/avatar";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, UsersIcon, WhatsAppIcon } from "@/components/icons";
import { ListSearch } from "@/components/ui/list-search";
import { Empty, PageHead } from "@/components/ui/page";
import { contactKinds, type ContactKind } from "@/lib/crm";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Contatos" };
export const dynamic = "force-dynamic";
const PAGE = 60;
const plural: Record<ContactKind, string> = { client: "Clientes", owner: "Proprietários", partner: "Parceiros", other: "Outros" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ q?: string; tipo?: string; pagina?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const kind = sp.tipo && sp.tipo in contactKinds ? (sp.tipo as ContactKind) : null;
  const page = Math.max(1, Math.min(200, parseInt(sp.pagina ?? "1", 10) || 1));
  const supabase = await createClient();

  let query = supabase.from("contacts").select("id, full_name, kind, phone, whatsapp, email, city, tags", { count: "exact" })
    .eq("organization_id", ws.organization.id).order("full_name").range((page - 1) * PAGE, page * PAGE - 1);
  if (kind) query = query.eq("kind", kind);
  if (q) {
    const s = q.replace(/[%,()*\\"']/g, " ").trim();
    if (s) query = query.or(`full_name.ilike.%${s}%,phone.ilike.%${s}%,whatsapp.ilike.%${s}%,email.ilike.%${s}%,city.ilike.%${s}%`);
  }
  const { data: rows, count, error } = await query;
  const total = count ?? 0;
  const href = (o: { tipo?: string | null; pagina?: number }) => { const n = new URLSearchParams(); if (q) n.set("q", q); const t = o.tipo === undefined ? kind : o.tipo; if (t) n.set("tipo", t); if (o.pagina && o.pagina > 1) n.set("pagina", String(o.pagina)); return `/app/contatos${n.size ? `?${n}` : ""}`; };
  const letter = (n: string) => (n.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0] ?? "").toUpperCase();
  const blank = !q && !kind && total === 0;

  return (
    <>
      <PageHead title="Contatos" note={error || blank ? undefined : `${total} ${total === 1 ? "pessoa" : "pessoas"}`} actions={blank ? undefined : <Link href="/app/contatos/novo" className="btn btn-sm btn-line"><PlusIcon size={18} />Novo</Link>} />
      {blank && !error ? (
        <Empty icon={<UsersIcon size={24} />} title="Nenhum contato ainda" text="Cadastre quem você atende. Um lead também vira contato com um toque na ficha dele."><Link href="/app/contatos/novo" className="btn btn-gold"><PlusIcon size={19} />Novo contato</Link></Empty>
      ) : (
        <>
          <div className="lg:max-w-[30rem]"><ListSearch placeholder="Nome, telefone, e-mail ou cidade" /></div>
          <nav aria-label="Tipo de contato" className="opts opts-x mt-3">
            <Link href={href({ tipo: null })} className="opt !min-h-10 !text-sm" aria-current={!kind ? "page" : undefined}>Todos</Link>
            {(Object.keys(contactKinds) as ContactKind[]).map((k) => <Link key={k} href={href({ tipo: k })} className="opt !min-h-10 !text-sm" aria-current={kind === k ? "page" : undefined}>{plural[k]}</Link>)}
          </nav>
        </>
      )}
      {error && <p role="alert" className="mt-5 bad">Não foi possível carregar os contatos. Atualize a página.</p>}
      {!error && !blank && total === 0 && <div className="mt-6"><Empty title="Ninguém por aqui" text={q ? `Nada para “${q}”. Tente só o primeiro nome ou parte do telefone.` : "Nenhum contato desse tipo."} /></div>}
      <ul className="mt-2 lg:grid lg:grid-cols-2 lg:gap-x-10">
        {(rows ?? []).map((c, i) => {
          const wa = whatsappDigits(c.whatsapp ?? c.phone), l = letter(c.full_name), head = !q && (i === 0 || letter(rows![i - 1].full_name) !== l);
          const tags = (c.tags as string[] | null) ?? [];
          return (
            <Fragment key={c.id}>
              {head && <li aria-hidden="true" className="grp lg:hidden">{l}</li>}
              <li className={`relative ${head ? "" : "border-t border-hair lg:border-t-0"} lg:border-b lg:border-hair`}>
                <div className="row">
                  <Avatar name={c.full_name} size={52} />
                  <div className="min-w-0"><h3 className="truncate"><Link href={`/app/contatos/${c.id}`} className="hit">{c.full_name}</Link></h3><p className="truncate">{[c.kind !== "client" ? contactKinds[c.kind as ContactKind] : null, c.whatsapp ?? c.phone ?? c.email, c.city, ...tags].filter(Boolean).join(", ") || "Sem telefone nem e-mail"}</p></div>
                  {wa ? <a className="wa up" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${c.full_name} no WhatsApp`}><WhatsAppIcon size={20} /></a> : <ChevronRightIcon size={18} className="go" />}
                </div>
              </li>
            </Fragment>
          );
        })}
      </ul>
      {total > PAGE && (
        <nav aria-label="Páginas" className="mt-6 flex items-center justify-between gap-3">
          {page > 1 ? <Link href={href({ pagina: page - 1 })} className="btn btn-sm btn-line"><ChevronLeftIcon size={17} />Anterior</Link> : <span />}
          <span className="hint">{page} de {Math.ceil(total / PAGE)}</span>
          {page * PAGE < total ? <Link href={href({ pagina: page + 1 })} className="btn btn-sm btn-line">Próxima<ChevronRightIcon size={17} /></Link> : <span />}
        </nav>
      )}
    </>
  );
}
