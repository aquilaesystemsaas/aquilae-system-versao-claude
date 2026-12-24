import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { NotificationPreferences, type PrefMap } from "@/components/notifications/preferences";
import { PushCard } from "@/components/notifications/push-card";
import { notificationEvents, type NotificationEvent } from "@/lib/notifications";
import { BusinessForm, PasswordForm, ProfileForm } from "@/components/account-forms";

export const metadata: Metadata = { title: "Configurações" };

const planStatus: Record<string, string> = { trialing: "Período de teste", active: "Ativa", past_due: "Pagamento pendente", canceled: "Cancelada", expired: "Expirada", suspended: "Suspensa", incomplete: "Incompleta" };

export default async function SettingsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const [{ data: { user } }, { data: p }, { data: o }, { data: prefs }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profiles").select("full_name, phone, whatsapp, creci, city, state").eq("id", ws.userId).maybeSingle(),
    supabase.from("organizations").select("name, phone, email, address_text, creci, creci_state").eq("id", ws.organization.id).maybeSingle(),
    supabase.from("notification_preferences").select("event_type, channel, enabled").eq("user_id", ws.userId).eq("organization_id", ws.organization.id),
  ]);
  const off = (ev: string, ch: string) => (prefs ?? []).some((x) => x.event_type === ev && x.channel === ch && !x.enabled);
  const prefMap = Object.fromEntries((Object.keys(notificationEvents) as NotificationEvent[]).map((ev) => [ev, { in_app: !off(ev, "in_app"), push: !off(ev, "push") }])) as PrefMap;
  const sub = ws.subscription;
  const trialEnd = sub?.trial_ends_at ? new Date(sub.trial_ends_at).toLocaleDateString("pt-BR") : null;
  const card = "panel p-5 md:p-7";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Configurações</h1>
        <p className="mt-1 text-muted">Seus dados, sua senha e a sua conta.</p>
      </div>

      <section className={card} aria-labelledby="c-conta">
        <h2 id="c-conta" className="font-display text-2xl">Sua conta</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">E-mail de acesso</dt><dd className="mt-0.5 font-medium break-all">{user?.email}</dd></div>
          <div><dt className="text-muted">Plano</dt><dd className="mt-0.5 font-medium">{sub?.plan_name ?? "—"}{sub ? ` · ${planStatus[sub.status] ?? sub.status}` : ""}{trialEnd && sub?.status === "trialing" ? ` (até ${trialEnd})` : ""}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted">Para trocar o e-mail de acesso ou o plano, fale com o suporte pela Ajuda.</p>
      </section>

      <section className={card} aria-labelledby="c-pessoal">
        <h2 id="c-pessoal" className="font-display mb-4 text-2xl">Dados pessoais</h2>
        <ProfileForm v={{ full_name: p?.full_name ?? "", phone: p?.phone ?? "", whatsapp: p?.whatsapp ?? "", creci: p?.creci ?? "", city: p?.city ?? "", state: p?.state ?? "" }} />
      </section>

      <section className={card} aria-labelledby="c-negocio">
        <h2 id="c-negocio" className="font-display mb-4 text-2xl">Dados do negócio</h2>
        <BusinessForm canEdit={["owner", "admin"].includes(ws.role)} v={{ name: o?.name ?? "", phone: o?.phone ?? "", email: o?.email ?? "", address_text: o?.address_text ?? "", creci: o?.creci ?? "", creci_state: o?.creci_state ?? "" }} />
      </section>

      <section id="notificacoes" className="scroll-mt-24 space-y-4" aria-labelledby="c-avisos">
        <div className={card}>
          <h2 id="c-avisos" className="font-display text-2xl">Notificações</h2>
          <p className="mb-2 mt-1 text-sm text-muted">Escolha o que a Aquilae avisa e onde.</p>
          <NotificationPreferences initial={prefMap} />
        </div>
        <PushCard userId={ws.userId} />
      </section>

      <section className={card} aria-labelledby="c-senha">
        <h2 id="c-senha" className="font-display mb-4 text-2xl">Senha</h2>
        <PasswordForm />
      </section>

      <section className={card} aria-labelledby="c-dados">
        <h2 id="c-dados" className="font-display text-2xl">Seus dados (LGPD)</h2>
        <p className="mt-2 text-muted">Você pode baixar uma cópia de tudo o que está na sua conta: imóveis, contatos, leads, negociações e agenda.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/app/configuracoes/exportar" className="btn btn-dark" download>Baixar meus dados</a>
          <Link href="/privacidade/solicitacao" className="btn btn-ghost-dark">Pedir correção ou exclusão da conta</Link>
        </div>
      </section>
    </div>
  );
}
