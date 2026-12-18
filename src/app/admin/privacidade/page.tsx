import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import { PrivacyStatusControl } from "@/components/admin-controls";

export const metadata: Metadata = { title: "Pedidos LGPD" };

const kinds: Record<string, string> = { access: "Acesso aos dados", correction: "Correção", deletion: "Exclusão", portability: "Portabilidade", revoke_consent: "Revogar consentimento", info: "Informações", other: "Outro" };

export default async function PrivacyAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("privacy_requests").select("id, name, email, kind, message, status, created_at, resolved_at").order("created_at", { ascending: false }).limit(100);
  const rows = data ?? [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Pedidos de privacidade</h1>
        <p className="mt-1 text-muted">Pedidos feitos em “Seus dados (LGPD)”. Responda por e-mail e depois marque como resolvido.</p>
      </div>
      {rows.length === 0 && <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">Nenhum pedido até agora.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{kinds[r.kind] ?? r.kind}</p>
                <p className="text-sm text-muted">{r.name} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a> · {new Date(r.created_at).toLocaleDateString("pt-BR")}</p>
              </div>
              <PrivacyStatusControl id={r.id} status={r.status} />
            </div>
            {r.message && <p className="mt-3 whitespace-pre-line text-sm">{r.message}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
