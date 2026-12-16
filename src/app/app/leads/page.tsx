import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

const when = (v: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(v));

export default async function LeadsPage() {
  await getWorkspace();
  const supabase = await createClient();
  const { data: leads, error } = await supabase
    .from("leads")
    .select("id, name, phone, whatsapp, email, message, created_at, status, property:properties(id, code, title)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl">Leads</h1>
      <p className="mb-8 mt-1 text-muted">Pessoas que entraram em contato pelo seu site. O funil completo (Kanban) chega no próximo marco.</p>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os leads.</p>}
      {!error && leads?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl">Nenhum contato ainda</p>
          <p className="mx-auto mt-2 max-w-md text-muted">Quando alguém preencher o formulário do seu site, o contato aparece aqui.</p>
          <Link href="/app/site" className="btn btn-dark mt-6">Configurar meu site</Link>
        </div>
      )}
      <ul className="space-y-4">
        {leads?.map((l) => {
          const wa = whatsappDigits(l.whatsapp ?? l.phone);
          const prop = l.property as unknown as { id: string; code: string; title: string } | null;
          return (
            <li key={l.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-sm text-muted">{[l.phone ?? l.whatsapp, l.email].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="text-sm text-muted">{when(l.created_at as string)}</p>
              </div>
              {prop && <p className="mt-2 text-sm">Imóvel: <Link className="font-medium underline" href={`/app/imoveis/${prop.id}`}>{prop.code} — {prop.title}</Link></p>}
              {l.message && <p className="mt-3 whitespace-pre-line rounded-xl bg-paper p-3 text-sm">{l.message}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !py-2">Responder no WhatsApp<span className="sr-only"> (nova aba)</span></a>}
                {l.email && <a href={`mailto:${l.email}`} className="btn btn-ghost-dark !py-2">Enviar e-mail</a>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
