"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { PHOTO_SPECS, checkPhoto, specHint, type PhotoSpec } from "@/lib/photo-specs";
import { ColorPicker } from "./color-picker";
import { BrokerPhotoField } from "./broker-photo-field";
import { HEX } from "@/lib/color";
import { layoutInfo, layoutOf, layoutDefaults, blockLabels, newBlock, type Block, type BlockType, type LayoutKey } from "@/lib/site-layouts";
import { socialNetworks } from "@/lib/social";
import { saveSite, setSitePublished, type SiteInput } from "@/app/app/site/actions";
import { siteAssetUrl, siteExtras, themes, type Site, type ThemeKey } from "@/lib/site-shared";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

function ImageField({ label, hint, orgId, kind, value, onChange, max, spec }: { label: string; hint: string; orgId: string; kind: string; value: string; onChange: (p: string) => void; max: number; spec: PhotoSpec }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const id = `img-${kind}`;
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); setErr(null);
    try {
      const chk = await checkPhoto(file, spec);
      if (!chk.ok) { setErr(chk.problem); setBusy(false); return; }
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
        <img src={url} alt={`Pré-visualização: ${label}`} className="h-24 w-full rounded-xl bg-[#0F1318] object-contain" />
      ) : <div className="flex h-24 w-full items-center justify-center rounded-xl bg-line text-sm text-muted">Sem imagem</div>}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className={`btn btn-dark !px-4 !py-2 focus-within:ring-2 focus-within:ring-gold ${busy ? "opacity-60" : "cursor-pointer"}`}>
          {busy ? "Enviando..." : url ? "Trocar imagem" : "Escolher imagem"}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} className="sr-only" />
        </label>
        {value && <button type="button" onClick={() => onChange("")} className="text-sm text-red-700 underline">Remover</button>}
      </div>
      <p className="text-xs text-muted">{hint} {specHint(spec)}</p>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </div>
  );
}

export function SiteForm({ orgId, site, siteUrl }: { orgId: string; site: Site; siteUrl: string }) {
  const [v, setV] = useState<SiteInput>({
    slug: site.slug, theme_preset: site.theme?.preset === "custom" || (site.theme?.preset as string) in themes ? (site.theme!.preset as string) : "aco",
    broker_name: site.broker_name ?? "", agency_name: site.agency_name ?? "", creci: site.creci ?? "", tagline: site.tagline ?? "", about: site.about ?? "",
    whatsapp: site.whatsapp ?? "", whatsapp_message: site.whatsapp_message ?? "", contact_phone: site.contact_phone ?? "", contact_email: site.contact_email ?? "", address: site.address ?? "",
    social: Object.fromEntries(socialNetworks.map((n) => [n.key, (site.social as Record<string, string> | null)?.[n.key] ?? ""])),
    theme_primary: HEX.test(site.theme?.primary ?? "") ? site.theme!.primary : "#0a0e13", theme_accent: HEX.test(site.theme?.accent ?? "") ? site.theme!.accent : "#CFB677",
    ...(() => { const l = layoutOf(site.settings); return { layout: l.layout, header: l.header, tone: l.tone, blocks: l.blocks }; })(),
    logo_path: site.logo_path ?? "", broker_photo_path: site.broker_photo_path ?? "", hero_image_path: site.hero_image_path ?? "",
    ...(() => { const x = siteExtras(site.settings); return { photo_cutout: x.photoCutout, stat_years: x.statYears, stat_deals: x.statDeals }; })(),
  });
  const [published, setPublished] = useState(site.is_published);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof SiteInput>(k: K, val: SiteInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const bind = (k: Exclude<keyof SiteInput, "blocks">) => ({ id: k, value: v[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never) });
  const publicUrl = `${siteUrl}/s/${v.slug}`;

  function chooseLayout(k: LayoutKey) {
    // ao escolher "Livre" pela primeira vez, parte do layout que estava ativo
    setV((p) => {
      if (k !== "livre") return { ...p, layout: k, tone: layoutDefaults[k].tone };
      const cur = layoutOf({ layout: p.layout, header: p.header, tone: p.tone, blocks: p.blocks });
      return { ...p, layout: "livre", header: cur.header, tone: cur.tone, blocks: cur.blocks.map((b) => ({ ...b })) };
    });
  }
  const patchBlock = (i: number, patch: Partial<Block>) => setV((p) => ({ ...p, blocks: p.blocks.map((b, k) => (k === i ? { ...b, ...patch } : b)) }));
  const moveBlock = (i: number, d: -1 | 1) => setV((p) => {
    const l = [...p.blocks]; const j = i + d; if (j < 0 || j >= l.length) return p;
    [l[i], l[j]] = [l[j], l[i]]; return { ...p, blocks: l };
  });
  const removeBlock = (i: number) => setV((p) => ({ ...p, blocks: p.blocks.filter((_, k) => k !== i) }));
  const addBlock = (t: BlockType) => setV((p) => ({ ...p, blocks: [...p.blocks, newBlock(t)] }));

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
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <p className="font-semibold">{published ? "Seu site está no ar" : "Seu site ainda não está publicado"}</p>
          <p className="truncate text-sm text-muted">{publicUrl}</p>
        </div>
        {published && <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">Abrir site<span className="sr-only"> (nova aba)</span></a>}
        <button type="button" disabled={pending} onClick={() => toggle(!published)} className={`btn ${published ? "btn-ghost-dark" : "btn-gold"}`}>{published ? "Tirar do ar" : "Salvar e publicar"}</button>
      </div>

      <fieldset className="min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <legend className="px-2 font-display text-xl">Endereço do site</legend>
        <Field id="slug" label="Nome no endereço" hint="Letras minúsculas, números e hífen. Mais tarde você poderá usar seu próprio domínio.">
          <input {...bind("slug")} maxLength={40} className="field" />
        </Field>
      </fieldset>

      <fieldset className="min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <legend className="px-2 font-display text-xl">Identificação</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="broker_name" label="Seu nome"><input {...bind("broker_name")} className="field" /></Field>
          <Field id="creci" label="CRECI" hint="Obrigatório no anúncio de imóveis. Ex.: 12345-F/SP"><input {...bind("creci")} className="field" /></Field>
          <Field id="agency_name" label="Nome da imobiliária (opcional)"><input {...bind("agency_name")} className="field" /></Field>
          <Field id="tagline" label="Frase de destaque" hint="Aparece no topo da página inicial."><input {...bind("tagline")} maxLength={160} className="field" placeholder="Seu imóvel dos sonhos começa aqui" /></Field>
        </div>
        <Field id="about" label="Sobre você"><textarea {...bind("about")} rows={5} maxLength={3000} className="field" /></Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="stat_years" label="Anos de mercado (opcional)" hint="Aparece nos números do topo. Ex.: 12+. Só mostramos o que você preencher."><input {...bind("stat_years")} maxLength={14} className="field" placeholder="12+" /></Field>
          <Field id="stat_deals" label="Negócios realizados (opcional)" hint="Ex.: 180+. Informe só números verdadeiros."><input {...bind("stat_deals")} maxLength={14} className="field" placeholder="180+" /></Field>
        </div>
      </fieldset>

      <fieldset className="min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <legend className="px-2 font-display text-xl">Contato</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="whatsapp" label="WhatsApp" hint="Com DDD. Cria o botão de conversa no site."><input {...bind("whatsapp")} type="tel" className="field" placeholder="(11) 91234-5678" /></Field>
          <Field id="contact_phone" label="Telefone"><input {...bind("contact_phone")} type="tel" className="field" /></Field>
          <Field id="contact_email" label="E-mail de contato"><input {...bind("contact_email")} type="email" className="field" /></Field>
          <Field id="address" label="Endereço do escritório (opcional)"><input {...bind("address")} className="field" /></Field>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {socialNetworks.map((n) => (
            <Field key={n.key} id={`social_${n.key}`} label={`${n.label} (opcional)`} hint={n.key === "instagram" ? "Aparece como ícone no seu site." : undefined}>
              <input id={`social_${n.key}`} value={v.social[n.key] ?? ""} onChange={(e) => setV((p) => ({ ...p, social: { ...p.social, [n.key]: e.target.value } }))} className="field" placeholder={n.placeholder} autoCapitalize="none" autoCorrect="off" />
            </Field>
          ))}
        </div>
        <Field id="whatsapp_message" label="Mensagem inicial do WhatsApp" hint="Texto que já vem escrito quando o cliente clica no botão."><input {...bind("whatsapp_message")} maxLength={300} className="field" placeholder="Olá! Vim pelo seu site e gostaria de mais informações." /></Field>
      </fieldset>

      <fieldset className="min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <legend className="px-2 font-display text-xl">Layout da página inicial</legend>
        <div role="radiogroup" aria-label="Layout do site" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(layoutInfo) as LayoutKey[]).map((k) => {
            const on = v.layout === k;
            return (
              <button key={k} type="button" role="radio" aria-checked={on} onClick={() => chooseLayout(k)}
                className={`space-y-2 rounded-xl p-3 text-left ring-2 transition-colors ${on ? "ring-gold" : "ring-line hover:ring-gold/60"}`}>
                <LayoutThumb kind={k} />
                <span className="block text-sm font-semibold">{layoutInfo[k].label}</span>
                <span className="block text-xs text-muted">{layoutInfo[k].desc}</span>
              </button>
            );
          })}
        </div>
        <div role="radiogroup" aria-label="Fundo da página" className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium">Fundo da página:</span>
          {([["dark", "Escuro"], ["light", "Claro (creme)"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="radio" aria-checked={v.tone === k} onClick={() => set("tone", k)} className={`min-h-11 rounded-full px-4 py-1.5 ${v.tone === k ? "bg-gold text-ink font-semibold" : "bg-white ring-1 ring-line"}`}>{l}</button>
          ))}
        </div>
        {v.layout === "livre" && (
          <div className="space-y-4 rounded-xl bg-paper p-4 ring-1 ring-line">
            <div role="radiogroup" aria-label="Estilo do topo" className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium">Topo do site:</span>
              {([["bar", "Colorido"], ["light", "Claro"]] as const).map(([k, l]) => (
                <button key={k} type="button" role="radio" aria-checked={v.header === k} onClick={() => set("header", k)} className={`min-h-11 rounded-full px-4 py-1.5 ${v.header === k ? "bg-gold text-ink" : "bg-white ring-1 ring-line"}`}>{l}</button>
              ))}
            </div>
            <p className="text-sm text-muted">Escolha quais blocos aparecem e a ordem. Use as setas para mover.</p>
            <ol className="space-y-3">
              {v.blocks.map((b, i) => (
                <li key={b.id} className="rounded-xl bg-white p-4 ring-1 ring-line">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="min-w-0 flex-1 font-medium">{blockLabels[b.type]}</span>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={b.visible} onChange={(e) => patchBlock(i, { visible: e.target.checked })} className="h-4 w-4 accent-[#CFB677]" />Mostrar</label>
                    <button type="button" onClick={() => moveBlock(i, -1)} disabled={i === 0} aria-label={`Mover ${blockLabels[b.type]} para cima`} className="min-h-11 min-w-11 rounded-lg px-3 py-1.5 ring-1 ring-line disabled:opacity-40">↑</button>
                    <button type="button" onClick={() => moveBlock(i, 1)} disabled={i === v.blocks.length - 1} aria-label={`Mover ${blockLabels[b.type]} para baixo`} className="min-h-11 min-w-11 rounded-lg px-3 py-1.5 ring-1 ring-line disabled:opacity-40">↓</button>
                    <button type="button" onClick={() => removeBlock(i)} className="text-sm text-red-700 underline">Remover<span className="sr-only"> {blockLabels[b.type]}</span></button>
                  </div>
                  <BlockOptions b={b} onChange={(p) => patchBlock(i, p)} />
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="add-block" className="text-sm font-medium">Adicionar bloco</label>
              <select id="add-block" value="" onChange={(e) => { if (e.target.value) addBlock(e.target.value as BlockType); }} className="field !w-auto !py-2 text-sm">
                <option value="">Escolher...</option>
                {(Object.keys(blockLabels) as BlockType[]).map((t) => <option key={t} value={t}>{blockLabels[t]}</option>)}
              </select>
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <legend className="px-2 font-display text-xl">Aparência</legend>
        <div role="radiogroup" aria-label="Tema de cores" className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(themes) as ThemeKey[]).map((k) => {
            const t = themes[k]; const on = v.theme_preset === k;
            return (
              <button key={k} type="button" role="radio" aria-checked={on} onClick={() => set("theme_preset", k)}
                className={`flex items-center gap-3 rounded-xl p-3 text-left ring-2 transition-colors ${on ? "ring-gold" : "ring-line hover:ring-gold/60"}`}>
                <span className="flex h-10 w-14 overflow-hidden rounded-lg"><span className="flex-1" style={{ background: t.primary }} /><span className="flex-1" style={{ background: t.accent }} /></span>
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            );
          })}
          <button type="button" role="radio" aria-checked={v.theme_preset === "custom"} onClick={() => set("theme_preset", "custom")}
            className={`flex items-center gap-3 rounded-xl p-3 text-left ring-2 transition-colors ${v.theme_preset === "custom" ? "ring-gold" : "ring-line hover:ring-gold/60"}`}>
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
          <BrokerPhotoField orgId={orgId} value={v.broker_photo_path} cutout={v.photo_cutout} onChange={(p, c) => setV((s) => ({ ...s, broker_photo_path: p, photo_cutout: p ? c : false }))} />
          <ImageField label="Logo" hint="Fundo transparente funciona melhor. Aparece no topo, sobre a cor do tema." orgId={orgId} kind="logo" value={v.logo_path} onChange={(p) => set("logo_path", p)} max={800} spec={PHOTO_SPECS.logo} />
          <ImageField label="Imagem de fundo do topo" hint="Foto de fundo da página inicial (opcional)." orgId={orgId} kind="hero" value={v.hero_image_path} onChange={(p) => set("hero_image_path", p)} max={1920} spec={PHOTO_SPECS.fundo} />
        </div>
        <p className="text-xs text-muted">Ao enviar imagens, você declara ter o direito de usá-las e divulgá-las.</p>
      </fieldset>

      {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}
      <div className="flex gap-3"><button type="button" className="btn btn-dark" disabled={pending} onClick={() => save()}>{pending ? "Salvando..." : "Salvar alterações"}</button></div>
    </div>
  );
}

function LayoutThumb({ kind }: { kind: LayoutKey }) {
  const bar = "bg-slate-500", soft = "bg-line";
  return (
    <span aria-hidden="true" className="block h-20 overflow-hidden rounded-lg bg-white ring-1 ring-line">
      {kind === "aquilae" && (<span className="relative block h-full bg-[#0F1318]"><span className="absolute left-2 top-3 block h-2 w-1/2 rounded bg-white/70" /><span className="absolute left-2 top-7 block h-1.5 w-1/3 rounded bg-[#CFB677]" /><span className="absolute bottom-0 right-3 block h-14 w-7 rounded-t-full bg-[#CFB677]/70" /><span className="absolute bottom-2 left-2 block h-1 w-1/2 rounded bg-[#CFB677]/40" /></span>)}
      {kind === "classico" && (<><span className={`block h-9 ${bar}`} /><span className="mt-1.5 grid grid-cols-3 gap-1 px-1.5"><span className={`h-6 rounded ${soft}`} /><span className={`h-6 rounded ${soft}`} /><span className={`h-6 rounded ${soft}`} /></span></>)}
      {kind === "moderno" && (<span className="grid h-full grid-cols-2 gap-1.5 p-1.5"><span className="space-y-1 pt-2"><span className={`block h-2 w-3/4 rounded ${bar}`} /><span className={`block h-1.5 w-1/2 rounded ${soft}`} /></span><span className={`rounded ${soft}`} /></span>)}
      {kind === "vitrine" && (<><span className={`block h-5 ${bar}`} /><span className="mt-1.5 grid grid-cols-4 gap-1 px-1.5"><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /><span className={`h-5 rounded ${soft}`} /></span></>)}
      {kind === "livre" && (<span className="grid h-full grid-cols-2 gap-1 p-1.5"><span className={`rounded ${soft}`} /><span className={`rounded border-2 border-dashed border-slate-400`} /><span className={`rounded border-2 border-dashed border-slate-400`} /><span className={`rounded ${soft}`} /></span>)}
    </span>
  );
}

function BlockOptions({ b, onChange }: { b: Block; onChange: (p: Partial<Block>) => void }) {
  const f = (k: string) => `${b.id}-${k}`;
  const input = "field !py-2 text-sm";
  if (b.type === "hero") return (
    <div className="mt-3 grid gap-3 md:grid-cols-3">
      <div><label htmlFor={f("st")} className="mb-1 block text-xs font-medium">Estilo do banner</label>
        <select id={f("st")} value={b.style ?? "full"} onChange={(e) => onChange({ style: e.target.value as Block["style"] })} className={input}>
          <option value="aquilae">Aquilae (foto em destaque)</option><option value="full">Grande, com imagem de fundo</option><option value="split">Claro, com foto ao lado</option><option value="compact">Compacto</option>
        </select></div>
      <div className="md:col-span-2"><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Título (vazio = sua frase de destaque)</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
    </div>
  );
  if (b.type === "destaques" || b.type === "recentes") return (
    <div className="mt-3 grid gap-3 md:grid-cols-3">
      <div><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Título</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
      <div><label htmlFor={f("n")} className="mb-1 block text-xs font-medium">Quantidade</label>
        <select id={f("n")} value={b.count ?? 6} onChange={(e) => onChange({ count: Number(e.target.value) })} className={input}>{[3, 4, 6, 8, 9, 12].map((n) => <option key={n} value={n}>{n} imóveis</option>)}</select></div>
      <div><label htmlFor={f("c")} className="mb-1 block text-xs font-medium">Colunas</label>
        <select id={f("c")} value={b.cols ?? 3} onChange={(e) => onChange({ cols: Number(e.target.value) as 2 | 3 | 4 })} className={input}><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></div>
    </div>
  );
  if (b.type === "texto") return (
    <div className="mt-3 space-y-3">
      <div><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Título</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
      <div><label htmlFor={f("x")} className="mb-1 block text-xs font-medium">Texto</label><textarea id={f("x")} rows={3} value={b.text ?? ""} maxLength={1500} onChange={(e) => onChange({ text: e.target.value })} className={input} /></div>
    </div>
  );
  if (b.type === "cta_whatsapp") return (
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <div><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Chamada</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
      <div><label htmlFor={f("b")} className="mb-1 block text-xs font-medium">Texto do botão</label><input id={f("b")} value={b.button ?? ""} maxLength={40} onChange={(e) => onChange({ button: e.target.value })} className={input} /></div>
    </div>
  );
  if (b.type === "vender") return (
    <div className="mt-3 space-y-3">
      <div><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Título (use *asteriscos* para destacar em dourado)</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
      <div><label htmlFor={f("x")} className="mb-1 block text-xs font-medium">Texto de apoio</label><textarea id={f("x")} rows={2} value={b.text ?? ""} maxLength={1500} onChange={(e) => onChange({ text: e.target.value })} className={input} /></div>
    </div>
  );
  return (
    <div className="mt-3"><label htmlFor={f("t")} className="mb-1 block text-xs font-medium">Título (opcional)</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className={input} /></div>
  );
}
