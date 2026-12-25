import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import { PrivacyStatusControl } from "@/components/admin-controls";
import { MailIcon, ShieldIcon } from "@/components/icons";
import { Empty, PageHead } from "@/components/ui/page";

export const metadata: Metadata = { title: "Pedidos LGPD" };

const kinds: Record<string, string> = { access: "Acesso aos dados", correction: "Correção", deletion: "Exclusão", portability: "Portabilidade", revoke_consent: "Revogar consentimento", info: "Informações", other: "Outro" };

export default async function PrivacyAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("privacy_requests").select("id, name, email, kind, message, status, created_at, resolved_at").order("created_at", { ascending: false }).limit(100);
  const rows = data ?? [];
  return (
    <div className="narrow">
      <PageHead title="Pedidos LGPD" note="Responda por e-mail e depois marque como resolvido." />
      {rows.length === 0 ? <Empty icon={<ShieldIcon size={24} />} title="Nenhum pedido" text="Quando alguém pedir acesso, correção ou exclusão dos dados, o pedido aparece aqui." /> : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="panel box">
              <h2>{kinds[r.kind] ?? r.kind}</h2>
              <p className="hint">{r.name}, {new Date(r.created_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
              {r.message && <p className="mt-3 whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{r.message}</p>}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-[auto_minmax(0,14rem)] sm:justify-between"><a className="btn btn-line" href={`mailto:${r.email}`}><MailIcon size={18} />Responder {r.email}</a><PrivacyStatusControl id={r.id} status={r.status} /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
