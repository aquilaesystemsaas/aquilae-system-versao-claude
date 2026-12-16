"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { ColorPicker } from "./color-picker";
import { HEX } from "@/lib/color";
import { saveSite, setSitePublished, type SiteInput } from "@/app/app/site/actions";
import { siteAssetUrl, themes, type Site, type ThemeKey } from "@/lib/site-shared";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

function ImageField({ label, hint, orgId, kind, value, onChange, max }: { label: string; hint: string; orgId: string; kind: string; value: string; onChange: (p: string) => void; max: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const id = `img-${kind}`;
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); setErr(null);
    try {
      const supabase = createClient();
      const blob = await shrinkImage(file, max);
      const path = `${orgId}/${kind}-${crypto.randomUUID()}.webp`;
      const up = await supabase.storage.from("site-assets").upload(path, blob, { contentType: "image/webp" });
      if (up.error) throw up.error;
      if (value) await supabase.storage.from("site-assets").remove([value]);
      onChange(path);
    } catch { setErr("Não foi possível enviar a imagem. Use JPG, PNG ou WebP de até 5 MB."); }
    setBusy(false);
  }
  const url = siteAssetUrl(value);
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`Pré-visualização: ${label}`} className="h-24 w-full rounded-xl bg-ink/90 object-contain" />
      ) : <div className="flex h-24 w-full items-center justify-center rounded-xl bg-line text-sm text-muted">Sem imagem</div>}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className={`btn btn-dark !px-4 !py-2 focus-within:ring-2 focus-within:ring-gold ${busy ? "opacity-60" : "cursor-pointer"}`}>
          {busy ? "Enviando..." : url ? "Trocar imagem" : "Escolher imagem"}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} className="sr-only" />
        </label>
        {value && <button type="button" onClick={() => onChange("")} className="text-sm text-red-700 underline">Remover</button>}
      </div>
      <p className="text-xs text-muted">{hint}</p>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </div>
  );
}

export function SiteForm({ orgId, site, siteUrl }: { orgId: string; site: Site; siteUrl: string }) {
  const [v, setV] = useState<SiteInput>({
    slug: site.slug, theme_preset: site.theme?.preset === "custom" || (site.theme?.preset as string) in themes ? (site.theme!.preset as string) : "ouro",
    broker_name: site.broker_name ?? "", agency_name: site.agency_name ?? "", creci: site.creci ?? "", tagline: site.tagline ?? "", about: site.about ?? "",
    whatsapp: site.whatsapp ?? "", whatsapp_message: site.whatsapp_message ?? "", contact_phone: site.contact_phone ?? "", contact_email: site.contact_email ?? "", address: site.address ?? "",
    theme_primary: HEX.test(site.theme?.primary ?? "") ? site.theme!.primary : "#0C0D0E", theme_accent: HEX.test(site.theme?.accent ?? "") ? site.theme!.accent : "#B58B43",
    logo_path: site.logo_path ?? "", broker_photo_path: site.broker_photo_path ?? "", hero_image_path: site.hero_image_path ?? "",
  });
  const [published, setPublished] = useState(site.is_published);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof SiteInput>(k: K, val: SiteInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const bind = (k: keyof SiteInput) => ({ id: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never) });
  const publicUrl = `${siteUrl}/s/${v.slug}`;

  function save(then?: () => void) {
    setMsg(null);
    start(async () => {
      const r = await saveSite(site.id, v);
      if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Erro ao salvar." });
      setMsg({ ok: true, text: "Alterações salvas." });
      then?.();
    });
  }
  function toggle(next: boolean) {
    save(() => start(async () => {
      const r = await setSitePublished(site.id, next);
      if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Erro." });
      setPublished(next);
      setMsg({ ok: true, text: next ? "Site publicado!" : "Site fora do ar." });
    }));
  }

  return (
    <div className="space-y-8">
      <div className={`flex flex-wrap items-center gap-4 rounded-2xl p-5 ${published ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-white ring-1 ring-line"}`}>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{published ? "Seu site está no ar" : "Seu site ainda não está publicado"}</p>
          <p className="truncate text-sm text-muted">{publicUrl}</p>
        </div>
        {published && <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">Abrir site<span className="sr-only"> (nova aba)</span></a>}
        <button type="button" disabled={pending} onClick={() => toggle(!published)} className={`btn ${published ? "btn-ghost-dark" : "btn-gold"}`}>{published ? "Tirar do ar" : "Salvar e publicar"}</button>
      </div>

      <fieldset className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <legend className="px-2 font-display text-xl">Endereço do site</legend>
        <Field id="slug" label="Nome no endereço" hint="Letras minúsculas, números e hífen. Mais tarde você poderá usar seu próprio domínio.">
          <input {...bind("slug")} maxLength={40} className="field" />
        </Field>
      </fieldset>

      <fieldset className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <legend className="px-2 font-display text-xl">Identificação</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="broker_name" label="Seu nome"><input {...bind("broker_name")} className="field" /></Field>
          <Field id="creci" label="CRECI" hint="Obrigatório no anúncio de imóveis. Ex.: 12345-F/SP"><input {...bind("creci")} className="field" /></Field>
          <Field id="agency_name" label="Nome da imobiliária (opcional)"><input {...bind("agency_name")} className="field" /></Field>
          <Field id="tagline" label="Frase de destaque" hint="Aparece no topo da página inicial."><input {...bind("tagline")} maxLength={160} className="field" placeholder="Seu imóvel dos sonhos começa aqui" /></Field>
        </div>
        <Field id="about" label="Sobre você"><textarea {...bind("about")} rows={5} maxLength={3000} className="field" /></Field>
      </fieldset>

      <fieldset className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <legend className="px-2 font-display text-xl">Contato</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="whatsapp" label="WhatsApp" hint="Com DDD. Cria o botão de conversa no site."><input {...bind("whatsapp")} type="tel" className="field" placeholder="(11) 91234-5678" /></Field>
          <Field id="contact_phone" label="Telefone"><input {...bind("contact_phone")} type="tel" className="field" /></Field>
          <Field id="contact_email" label="E-mail de contato"><input {...bind("contact_email")} type="email" className="field" /></Field>
          <Field id="address" label="Endereço do escritório (opcional)"><input {...bind("address")} className="field" /></Field>
        </div>
        <Field id="whatsapp_message" label="Mensagem inicial do WhatsApp" hint="Texto que já vem escrito quando o cliente clica no botão."><input {...bind("whatsapp_message")} maxLength={300} className="field" placeholder="Olá! Vim pelo seu site e gostaria de mais informações." /></Field>
      </fieldset>

      <fieldset className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <legend className="px-2 font-display text-xl">Aparência</legend>
        <div role="radiogroup" aria-label="Tema de cores" className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(themes) as ThemeKey[]).map((k) => {
            const t = themes[k]; const on = v.theme_preset === k;
            return (
              <button key={k} type="button" role="radio" aria-checked={on} onClick={() => set("theme_preset", k)}
                className={`flex items-center gap-3 rounded-xl p-3 text-left ring-2 transition-colors ${on ? "ring-ink" : "ring-line hover:ring-gold"}`}>
                <span className="flex h-10 w-14 overflow-hidden rounded-lg"><span className="flex-1" style={{ background: t.primary }} /><span className="flex-1" style={{ background: t.accent }} /></span>
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            );
          })}
          <button type="button" role="radio" aria-checked={v.theme_preset === "custom"} onClick={() => set("theme_preset", "custom")}
            className={`flex items-center gap-3 rounded-xl p-3 text-left ring-2 transition-colors ${v.theme_preset === "custom" ? "ring-ink" : "ring-line hover:ring-gold"}`}>
            <span className="flex h-10 w-14 overflow-hidden rounded-lg"><span className="flex-1" style={{ background: v.theme_primary }} /><span className="flex-1" style={{ background: v.theme_accent }} /></span>
            <span className="text-sm font-medium">Personalizado<span className="block text-xs font-normal text-muted">Escolha qualquer cor</span></span>
          </button>
        </div>
        {v.theme_preset === "custom" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorPicker label="Cor principal (topo e rodapé)" value={v.theme_primary} onChange={(c) => set("theme_primary", c)} previewRole="primary" />
            <ColorPicker label="Cor de destaque (botões)" value={v.theme_accent} onChange={(c) => set("theme_accent", c)} previewRole="accent" />
          </div>
        )}
        <div className="grid gap-6 md:grid-cols-3">
          <ImageField label="Logo" hint="Fundo transparente funciona melhor. Aparece no topo, sobre a cor do tema." orgId={orgId} kind="logo" value={v.logo_path} onChange={(p) => set("logo_path", p)} max={800} />
          <ImageField label="Sua foto" hint="Aparece na seção Sobre." orgId={orgId} kind="broker" value={v.broker_photo_path} onChange={(p) => set("broker_photo_path", p)} max={1000} />
          <ImageField label="Imagem de destaque" hint="Foto de fundo da página inicial." orgId={orgId} kind="hero" value={v.hero_image_path} onChange={(p) => set("hero_image_path", p)} max={1920} />
        </div>
        <p className="text-xs text-muted">Ao enviar imagens, você declara ter o direito de usá-las e divulgá-las.</p>
      </fieldset>

      {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}
      <div className="flex gap-3"><button type="button" className="btn btn-dark" disabled={pending} onClick={() => save()}>{pending ? "Salvando..." : "Salvar alterações"}</button></div>
    </div>
  );
}
