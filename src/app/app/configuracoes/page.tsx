import type { Metadata } from "next";
import Link from "next/link";
import { BusinessForm, PasswordForm, ProfileForm } from "@/components/account-forms";
import { InstallApp } from "@/components/install-app";
import { BellIcon, BuildingIcon, ChevronRightIcon, DownloadIcon, GlobeIcon, LockIcon, ShieldIcon, SunIcon } from "@/components/icons";
import { NotificationPreferences, type PrefMap } from "@/components/notifications/preferences";
import { PushCard } from "@/components/notifications/push-card";
import { SignOutButton } from "@/components/sign-out-button";
import { MotionSwitch } from "@/components/motion-switch";
import { ThemeSegment } from "@/components/theme-toggle";
import { EditSheet } from "@/components/ui/edit-sheet";
import { PageHead } from "@/components/ui/page";
import { notificationEvents, type NotificationEvent } from "@/lib/notifications";
import { siteAssetUrl } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Configurações" };

const planStatus: Record<string, string> = { active: "ativo", past_due: "pagamento pendente", canceled: "cancelado", expired: "expirado", suspended: "suspenso", incomplete: "incompleto" };
const go = <ChevronRightIcon size={20} />;

export default async function SettingsPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const [{ data: { user } }, { data: p }, { data: o }, { data: prefs }, { data: site }, { data: sub }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profiles").select("full_name, phone, whatsapp, creci, city, state").eq("id", ws.userId).maybeSingle(),
    supabase.from("organizations").select("name, phone, email, address_text, creci, creci_state").eq("id", org).maybeSingle(),
    supabase.from("notification_preferences").select("event_type, channel, enabled").eq("user_id", ws.userId).eq("organization_id", org),
    supabase.from("sites").select("is_published, broker_photo_path").eq("organization_id", org).maybeSingle(),
    supabase.from("subscriptions").select("created_at").eq("organization_id", org).maybeSingle(),
  ]);
  const off = (ev: string, ch: string) => (prefs ?? []).some((x) => x.event_type === ev && x.channel === ch && !x.enabled);
  const prefMap = Object.fromEntries((Object.keys(notificationEvents) as NotificationEvent[]).map((ev) => [ev, { in_app: !off(ev, "in_app"), push: !off(ev, "push") }])) as PrefMap;

  const name = p?.full_name ?? ws.fullName, photo = siteAssetUrl(site?.broker_photo_path ?? null);
  const words = name.trim().split(/\s+/), initials = ((words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
  const end = ws.subscription?.trial_ends_at ? new Date(ws.subscription.trial_ends_at) : null, trial = ws.subscription?.status === "trialing" && end;
  const began = sub?.created_at ? new Date(sub.created_at).getTime() : null;
  const part = trial && began ? Math.min(1, Math.max(0.03, (Date.now() - began) / Math.max(1, end.getTime() - began))) : null;
  const until = end ? new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(end) : "";
  const ways = (user?.app_metadata?.providers as string[] | undefined) ?? user?.identities?.map((i) => i.provider) ?? [];
  const google = ways.includes("google"), password = ways.includes("email");

  return (
    <div className="narrow">
      <PageHead title="Configurações" />

      <section className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-[clamp(0.625rem,3.6vw,1rem)]" aria-label="Você">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="" className="h-16 w-16 rounded-[1.25rem] bg-alt object-cover object-top" /> : <span className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-[color:var(--c-deep)] text-[1.375rem] font-medium text-[#E6D9B4]" aria-hidden="true">{initials}</span>}
        <div className="min-w-0"><h2 className="line-clamp-2 text-[clamp(1rem,4.8vw,1.1875rem)] leading-6">{name}</h2><p className="text-[clamp(0.875rem,4vw,1rem)] leading-5 text-tx2">{p?.creci ? `Corretor, CRECI ${p.creci}` : [p?.city, p?.state].filter(Boolean).join(", ") || "Corretor autônomo"}</p></div>
        <EditSheet label="Editar seus dados" title="Seus dados" trigger="Editar" className="btn btn-sm btn-line"><ProfileForm v={{ full_name: p?.full_name ?? "", phone: p?.phone ?? "", whatsapp: p?.whatsapp ?? "", creci: p?.creci ?? "", city: p?.city ?? "", state: p?.state ?? "" }} /></EditSheet>
      </section>

      {ws.subscription && (
        <section className="mt-6" aria-label="Seu plano">
          <p className="flex items-baseline justify-between gap-3"><strong className="font-semibold">{ws.subscription.plan_name ? `Plano ${ws.subscription.plan_name}` : "Seu plano"}</strong><span className="text-tx2">{trial ? `teste até ${until}` : planStatus[ws.subscription.status] ?? ws.subscription.status}</span></p>
          {part !== null && <span className="prog mt-2.5"><i style={{ width: `${Math.round(part * 100)}%` }} /></span>}
        </section>
      )}

      <h2 className="grp !pb-2.5 !pt-8">Seu trabalho</h2>
      <div className="panel set">
        <EditSheet label="Dados do negócio" title="Dados do negócio" className="set-r" trigger={<><BuildingIcon size={22} /><span><strong>Dados do negócio</strong><small>Nome, telefone, endereço e CRECI</small></span><span className="v">{go}</span></>}>
          <BusinessForm canEdit={["owner", "admin"].includes(ws.role)} v={{ name: o?.name ?? "", phone: o?.phone ?? "", email: o?.email ?? "", address_text: o?.address_text ?? "", creci: o?.creci ?? "", creci_state: o?.creci_state ?? "" }} />
        </EditSheet>
        <Link href="/app/site" className="set-r"><GlobeIcon size={22} /><strong>Meu site</strong><span className="v"><i className={`dot ${site?.is_published ? "dot-on" : ""}`} />{site?.is_published ? "No ar" : "Fora do ar"}{go}</span></Link>
      </div>

      <h2 id="notificacoes" className="grp !pb-2.5 !pt-8 scroll-mt-20">Avisos e aparência</h2>
      <div className="panel set">
        <PushCard userId={ws.userId} bare />
        <EditSheet label="O que a Aquilae avisa" title="O que a Aquilae avisa" text="Escolha os assuntos e onde quer receber." className="set-r" trigger={<><BellIcon size={22} /><span><strong>O que a Aquilae avisa</strong><small>Leads, agenda, atrasos e aluguéis</small></span><span className="v">{go}</span></>}><NotificationPreferences initial={prefMap} /></EditSheet>
        <div className="pb-4"><div className="set-r !pb-2.5"><SunIcon size={22} /><strong>Aparência</strong></div><ThemeSegment className="max-[359px]:[&_svg]:hidden" /></div>
        <MotionSwitch />
        <InstallApp className="set-r" icon label={<strong>Instalar o app neste aparelho</strong>} />
      </div>

      <h2 className="grp !pb-2.5 !pt-8">Conta e segurança</h2>
      <div className="panel set">
        <EditSheet label="Entrada e senha" title="Entrada e senha" className="set-r" trigger={<><LockIcon size={22} /><span className="min-w-0"><strong>Entrada e senha</strong><small className="truncate">{user?.email}</small></span><span className="v">{google && <><i className="dot dot-on" />Google</>}{go}</span></>}>
          <dl className="dl mb-6"><dt>E-mail</dt><dd>{user?.email}</dd><dt>Você entra com</dt><dd>{[google ? "Google" : null, password ? "e-mail e senha" : null].filter(Boolean).join(" ou ") || "e-mail"}</dd></dl>
          {password ? <><h3 className="mb-3 text-lg">Trocar a senha</h3><PasswordForm /></> : <p className="text-tx2">Você entra só pelo Google, então não tem senha na Aquilae. Se quiser criar uma, use <Link href="/recuperar-senha" className="font-semibold text-tx underline underline-offset-4">Recuperar senha</Link> com este e-mail.</p>}
          <p className="hint mt-5">Para trocar o e-mail de acesso, fale com o suporte pela Ajuda.</p>
        </EditSheet>
        <a href="/app/configuracoes/exportar" className="set-r" download><DownloadIcon size={22} /><span><strong>Baixar meus dados</strong><small>Imóveis, contatos, leads, negociações e agenda</small></span><span className="v">{go}</span></a>
        <Link href="/privacidade/solicitacao" className="set-r"><ShieldIcon size={22} /><span><strong>Corrigir dados ou excluir a conta</strong><small>Seu direito pela LGPD</small></span><span className="v">{go}</span></Link>
      </div>
      <SignOutButton className="btn btn-line mt-8 w-full sm:w-auto sm:min-w-[12rem]" />
    </div>
  );
}
