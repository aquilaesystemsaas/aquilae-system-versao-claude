import Link from "next/link";
import { ChevronRightIcon, ShieldIcon } from "@/components/icons";
import { PageHead } from "@/components/ui/page";
import { subStatusLabels } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

type Overview = { orgs_total: number; orgs_active: number; orgs_suspended: number; signups_7d: number; signups_30d: number; subs: Record<string, number>; properties_total: number; leads_30d: number; sites_published: number; privacy_open: number };

export default async function AdminHome() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_overview");
  const o = data as Overview | null;
  if (!o) return <><PageHead title="Visão geral" /><p role="alert" className="bad">Não foi possível carregar a visão geral. Atualize a página.</p></>;
  const subs = Object.entries(o.subs).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...subs.map(([, v]) => v));
  const stats: [number, string][] = [[o.sites_published, o.sites_published === 1 ? "site no ar" : "sites no ar"], [o.properties_total, "imóveis cadastrados"], [o.leads_30d, "leads em 30 dias"], [o.orgs_suspended, o.orgs_suspended === 1 ? "conta suspensa" : "contas suspensas"]];
  return (
    <>
      <PageHead title="Visão geral" note="Só números. Os clientes de cada corretor não aparecem aqui." />
      {o.privacy_open > 0 && <Link href="/admin/privacidade" className="panel mb-5 block px-4"><span className="set-r"><ShieldIcon size={22} /><span><strong>{o.privacy_open === 1 ? "1 pedido de privacidade em aberto" : `${o.privacy_open} pedidos de privacidade em aberto`}</strong><small>A LGPD pede resposta em prazo curto</small></span><span className="v"><ChevronRightIcon size={20} /></span></span></Link>}
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10">
        <Link href="/admin/corretores" className="deep block">
          <p className="n">{o.orgs_total}</p><p>{o.orgs_total === 1 ? "corretor na Aquilae" : "corretores na Aquilae"}</p>
          <span className="mt-4 grid grid-cols-2 gap-4 border-t border-[rgba(163,187,219,.16)] pt-3.5 text-sm text-[#AEBAC9] [&_b]:block [&_b]:text-lg [&_b]:font-semibold [&_b]:text-[#EDF1F7]"><span><b className="num">{o.signups_7d}</b>chegaram em 7 dias</span><span><b className="num">{o.signups_30d}</b>chegaram em 30 dias</span></span>
        </Link>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:mt-3">{stats.map(([n, l]) => <div key={l} className="flex flex-col-reverse justify-end border-l border-line pl-4 [&:nth-child(odd)]:border-l-0 [&:nth-child(odd)]:pl-0"><dt className="text-tx2">{l}</dt><dd className="num text-[1.875rem] font-medium leading-9 tracking-[-0.035em]">{n}</dd></div>)}</dl>
        <section aria-labelledby="a-ass"><div className="sh"><h2 id="a-ass">Assinaturas</h2></div>
          {subs.length === 0 ? <p className="text-tx2">Nenhuma assinatura ainda.</p> : <ul className="space-y-4">{subs.map(([k, v]) => <li key={k}><p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{subStatusLabels[k] ?? k}</span><span className="num text-tx2">{v}</span></p><span className="prog mt-2" aria-hidden="true"><i style={{ width: `${(v / max) * 100}%` }} /></span></li>)}</ul>}
        </section>
      </div>
    </>
  );
}
