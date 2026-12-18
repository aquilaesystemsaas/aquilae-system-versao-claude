import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { subStatusLabels } from "@/lib/admin";

type Overview = { orgs_total: number; orgs_active: number; orgs_suspended: number; signups_7d: number; signups_30d: number; subs: Record<string, number>; properties_total: number; leads_30d: number; sites_published: number; privacy_open: number };

function Tile({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const inner = (<><dt className="text-xs uppercase tracking-wider text-muted">{label}</dt><dd className="mt-1 font-display text-3xl">{value}</dd></>);
  return href ? <Link href={href} className="lift block rounded-2xl border border-line bg-white p-5">{inner}</Link> : <div className="rounded-2xl border border-line bg-white p-5">{inner}</div>;
}

export default async function AdminHome() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_overview");
  const o = data as Overview | null;
  if (!o) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar a visão geral.</p>;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Visão geral</h1>
        <p className="mt-1 text-muted">Só números. O conteúdo dos clientes de cada corretor não aparece aqui.</p>
      </div>
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Tile label="Corretores" value={o.orgs_total} href="/admin/corretores" />
        <Tile label="Contas ativas" value={o.orgs_active} />
        <Tile label="Contas suspensas" value={o.orgs_suspended} />
        <Tile label="Novos em 7 dias" value={o.signups_7d} />
        <Tile label="Novos em 30 dias" value={o.signups_30d} />
        <Tile label="Sites publicados" value={o.sites_published} />
        <Tile label="Imóveis cadastrados" value={o.properties_total} />
        <Tile label="Leads em 30 dias" value={o.leads_30d} />
      </dl>
      <section className="rounded-2xl border border-line bg-white p-5 md:p-7" aria-labelledby="a-ass">
        <h2 id="a-ass" className="font-display text-2xl">Assinaturas</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {Object.entries(o.subs).length === 0 && <li className="text-muted">Nenhuma assinatura ainda.</li>}
          {Object.entries(o.subs).map(([k, v]) => <li key={k} className="rounded-full border border-line px-4 py-1.5 text-sm"><span className="font-semibold">{v}</span> · {subStatusLabels[k] ?? k}</li>)}
        </ul>
      </section>
      {o.privacy_open > 0 && (
        <Link href="/admin/privacidade" className="lift block rounded-2xl border border-gold bg-white p-5">
          <p className="font-display text-xl">{o.privacy_open} {o.privacy_open === 1 ? "pedido de privacidade aberto" : "pedidos de privacidade abertos"}</p>
          <p className="mt-1 text-sm text-muted">A LGPD pede resposta em prazo curto. Abrir a lista.</p>
        </Link>
      )}
    </div>
  );
}
