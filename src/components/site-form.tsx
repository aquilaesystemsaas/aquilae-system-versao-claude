"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { saveSite, setSitePublished, type SiteInput } from "@/app/app/site/actions";
import { act } from "@/lib/act";
import { HEX } from "@/lib/color";
import { shrinkImage } from "@/lib/image";
import { checkPhoto, PHOTO_SPECS, specHint, type PhotoSpec } from "@/lib/photo-specs";
import { blockLabels, layoutDefaults, layoutInfo, layoutOf, newBlock, type Block, type BlockType, type LayoutKey } from "@/lib/site-layouts";
import { siteAssetUrl, siteExtras, themes, type Site, type ThemeKey } from "@/lib/site-shared";
import { socialNetworks } from "@/lib/social";
import { createClient } from "@/lib/supabase/client";
import { BrokerPhotoField } from "./broker-photo-field";
import { ColorPicker } from "./color-picker";
import { ArrowRightIcon, CameraIcon, CheckIcon, ChevronDownIcon, GlobeIcon, SendIcon, TrashIcon } from "./icons";
import { ShareLink } from "./share-link";
import { SitePreview } from "./site-preview";
import { ask, toast } from "./ui/feedback";
import { Choice } from "./ui/inputs";
import { GrowField } from "./ui/grow";

const TABS = ["Aparência", "Textos", "Fotos", "Contato", "Endereço"] as const;

function Field({ id, label, hint, children, wide }: { id: string; label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return <div className={wide ? "sm:col-span-2" : ""}><label htmlFor={id} className="lbl">{label}</label>{children}{hint && <p className="hint mt-1.5">{hint}</p>}</div>;
}

/** Logo e imagem de fundo: uma linha com a miniatura e o que fazer com ela. */
function ImageField({ label, hint, orgId, kind, value, onChange, max, spec }: { label: string; hint: string; orgId: string; kind: string; value: string; onChange: (p: string) => void; max: number; spec: PhotoSpec }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const id = `img-${kind}`, url = siteAssetUrl(value);
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); setErr(null);
    try {
      const chk = await checkPhoto(file, spec);
      if (!chk.ok) { setErr(chk.problem); setBusy(false); return; }
      const supabase = createClient(), blob = await shrinkImage(file, max), path = `${orgId}/${kind}-${crypto.randomUUID()}.webp`;
      const up = await supabase.storage.from("site-assets").upload(path, blob, { contentType: "image/webp" });
      if (up.error) throw up.error;
      if (value) await supabase.storage.from("site-assets").remove([value]);
      onChange(path);
    } catch { setErr("Não foi possível enviar a imagem. Use JPG, PNG ou WebP de até 5 MB."); }
    setBusy(false);
  }
  return (
    <div className="panel p-4">
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4">
        {url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={url} alt={`${label} atual`} className={`h-[4.5rem] w-full rounded-2xl ${kind === "logo" ? "bg-[#0F1318] object-contain p-2" : "bg-alt object-cover"}`} /> : <span className="flex h-[4.5rem] items-center justify-center rounded-2xl bg-alt text-muted"><CameraIcon size={22} /></span>}
        <div className="min-w-0"><p className="set-t">{label}</p><p className="hint">{hint}</p></div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label htmlFor={id} className={`mini !min-h-11 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[color:var(--c-goldline)] ${busy ? "opacity-60" : "cursor-pointer"}`}>
          {busy && <span className="spin" />}{busy ? "Enviando" : url ? "Trocar" : "Escolher imagem"}<span className="sr-only"> {label}</span>
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} className="sr-only" />
        </label>
        {value && <button type="button" onClick={() => onChange("")} className="mini mini-bad !min-h-11">Remover</button>}
      </div>
      <p className={err ? "bad mt-3 text-sm" : "hint mt-3"} role={err ? "alert" : undefined}>{err ?? specHint(spec)}</p>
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
  const [saved, setSaved] = useState(() => JSON.stringify(v));
  const [published, setPublished] = useState(site.is_published);
  const [tab, setTab] = useState(0);
  const [pending, start] = useTransition();
  const tabs = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(v) !== saved;
  const set = <K extends keyof SiteInput>(k: K, val: SiteInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const bind = (k: Exclude<keyof SiteInput, "blocks">) => ({ id: k, value: v[k] as string, className: "field", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never) });
  const live = JSON.parse(saved).slug as string, publicUrl = `${siteUrl}/s/${live}`;

  useEffect(() => { const b = tabs.current, e = b?.querySelector<HTMLElement>('[aria-selected="true"]'); if (b && e) b.scrollTo({ left: e.offsetLeft - b.clientWidth / 2 + e.clientWidth / 2, behavior: "smooth" }); }, [tab]);
  useEffect(() => { if (!dirty) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", f); return () => window.removeEventListener("beforeunload", f); }, [dirty]);
  const go = (i: number) => { setTab(i); const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 76; if (window.scrollY > y) window.scrollTo({ top: y }); };

  function chooseLayout(k: LayoutKey) {
    // ao escolher "Livre" pela primeira vez, parte do layout que estava ativo
    setV((p) => {
      if (k !== "livre") return { ...p, layout: k, tone: layoutDefaults[k].tone };
      const cur = layoutOf({ layout: p.layout, header: p.header, tone: p.tone, blocks: p.blocks });
      return { ...p, layout: "livre", header: cur.header, tone: cur.tone, blocks: cur.blocks.map((b) => ({ ...b })) };
    });
  }
  const patchBlock = (i: number, patch: Partial<Block>) => setV((p) => ({ ...p, blocks: p.blocks.map((b, k) => (k === i ? { ...b, ...patch } : b)) }));
  const moveBlock = (i: number, d: -1 | 1) => setV((p) => { const l = [...p.blocks], j = i + d; if (j < 0 || j >= l.length) return p; [l[i], l[j]] = [l[j], l[i]]; return { ...p, blocks: l }; });
  const removeBlock = (i: number) => setV((p) => ({ ...p, blocks: p.blocks.filter((_, k) => k !== i) }));

  function save(then?: () => void) {
    start(async () => {
      const now = JSON.stringify(v), r = await act(saveSite(site.id, v));
      if (!r.ok) { toast(r.error ?? "Não foi possível salvar.", { bad: true }); return; }
      setSaved(now);
      if (then) then(); else toast("Site salvo");
    });
  }
  const publish = (next: boolean) => save(() => start(async () => {
    const r = await act(setSitePublished(site.id, next));
    if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true, ms: 7000 }); return; }
    setPublished(next); toast(next ? "Seu site está no ar" : "Site fora do ar");
  }));
  const takeDown = async () => { if (await ask({ title: "Tirar o site do ar?", text: "Quem abrir o endereço não vê mais nada. Você pode publicar de novo quando quiser.", yes: "Tirar do ar", danger: true })) publish(false); };

  const bar = (
    <div className="win-bar two !mx-3 !mb-0 !mt-[-1.75rem] lg:!static lg:!mx-0 lg:!mt-4 lg:!grid lg:!grid-cols-2 lg:[&>*+*]:!bg-transparent lg:[&>*+*]:!text-tx lg:[&>*+*]:!shadow-[inset_0_0_0_1px_var(--c-line2)]">
      {published ? <><a href={publicUrl} target="_blank" rel="noopener noreferrer"><GlobeIcon size={18} />Abrir site<span className="sr-only"> (nova aba)</span></a><ShareLink url={publicUrl} title={v.agency_name || v.broker_name || "Meu site"}><SendIcon size={18} />Divulgar</ShareLink></>
        : <><button type="button" disabled={pending} onClick={() => publish(true)}>{pending ? <span className="spin" /> : <GlobeIcon size={18} />}Publicar</button><span className="!font-medium text-tx2"><i className="dot" />Fora do ar</span></>}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16.5rem] lg:items-start lg:gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] xl:gap-10">
      <div className={`lg:order-2 lg:sticky lg:top-24 ${tab === 0 ? "sticky top-[3.75rem] z-[6] -mx-5 bg-[color:var(--c-bg)] px-5 pb-1 pt-1 lg:mx-0 lg:bg-transparent lg:p-0" : ""}`}><SitePreview v={v} className="panel aspect-[16/11] !rounded-3xl lg:aspect-[16/12]" /><div className="hidden lg:block">{bar}</div></div>
      <div className="min-w-0 lg:order-1">
        <div className="relative z-[7] lg:hidden">{tab === 0 ? <div className="[&>.win-bar]:!mt-3 [&>.win-bar]:!mx-0">{bar}</div> : bar}</div>
        <div ref={top} className="h-4 lg:h-0" />
        <div ref={tabs} className="tabs" role="tablist" aria-label="Partes do site">{TABS.map((t, i) => <button key={t} type="button" role="tab" aria-selected={i === tab} onClick={() => go(i)}>{t}</button>)}</div>

        {tab === 0 && (
          <div className="space-y-8">
            <section aria-labelledby="s-mod"><h2 id="s-mod" className="lbl">Modelo</h2>
              <div role="radiogroup" aria-label="Modelo do site" className="grid grid-cols-3 gap-x-3 gap-y-4 xl:grid-cols-5">
                {(Object.keys(layoutInfo) as LayoutKey[]).map((k) => <button key={k} type="button" role="radio" aria-checked={v.layout === k} onClick={() => chooseLayout(k)} className="group min-w-0 text-left"><LayoutThumb kind={k} on={v.layout === k} /><span className={`mt-2 flex items-center gap-1 text-[clamp(0.8125rem,3.9vw,1rem)] font-semibold ${v.layout === k ? "" : "text-tx2"}`}>{layoutInfo[k].label}{v.layout === k && <CheckIcon size={16} strokeWidth={2.4} />}</span></button>)}
              </div>
              <p className="hint mt-2">{layoutInfo[v.layout].desc}</p>
            </section>
            <section aria-labelledby="s-cor"><h2 id="s-cor" className="lbl">Cores</h2>
              <div role="radiogroup" aria-label="Cores do site" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.25rem),1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                {[...(Object.keys(themes) as ThemeKey[]).map((k) => [k, themes[k].label, themes[k].primary, themes[k].accent] as const), ["custom", "Escolher cores", v.theme_primary, v.theme_accent] as const].map(([k, l, a, b]) => (
                  <button key={k} type="button" role="radio" aria-checked={v.theme_preset === k} onClick={() => set("theme_preset", k)} className={`flex min-h-14 min-w-0 items-center gap-[clamp(0.4375rem,2.6vw,0.625rem)] rounded-2xl p-2 pr-[clamp(0.375rem,3vw,0.75rem)] text-left text-[clamp(0.8125rem,3.7vw,0.875rem)] font-semibold leading-tight ${v.theme_preset === k ? "shadow-[inset_0_0_0_2px_var(--c-goldline)]" : "text-tx2 shadow-[inset_0_0_0_1px_var(--c-line2)]"}`}>
                    <span className="relative h-10 w-10 flex-none overflow-hidden rounded-xl ring-1 ring-black/10" style={{ background: a }}><i className="absolute bottom-0 right-0 h-5 w-5 rounded-tl-lg" style={{ background: b }} /></span>{l}
                  </button>
                ))}
              </div>
              {v.theme_preset === "custom" && <div className="mt-3 grid gap-2 sm:grid-cols-2"><ColorPicker label="Topo e rodapé" value={v.theme_primary} onChange={(c) => set("theme_primary", c)} previewRole="primary" /><ColorPicker label="Botões" value={v.theme_accent} onChange={(c) => set("theme_accent", c)} previewRole="accent" /></div>}
            </section>
            <section aria-labelledby="s-fun"><h2 id="s-fun" className="lbl">Fundo da página</h2>
              <div className="seg sm:max-w-xs" role="group" aria-label="Fundo da página">{([["light", "Claro"], ["dark", "Escuro"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={v.tone === k} onClick={() => set("tone", k)}>{l}</button>)}</div>
            </section>
            {v.layout === "livre" && (
              <section aria-labelledby="s-blo"><h2 id="s-blo" className="lbl">Partes da página</h2>
                <div className="seg mb-3 sm:max-w-xs" role="group" aria-label="Topo do site">{([["bar", "Topo colorido"], ["light", "Topo claro"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={v.header === k} onClick={() => set("header", k)}>{l}</button>)}</div>
                <ol className="space-y-2">
                  {v.blocks.map((b, i) => (
                    <li key={b.id} className={`panel px-3 py-2 ${b.visible ? "" : "opacity-70"}`}>
                      <div className="flex items-center gap-1">
                        <span className="flex flex-none"><button type="button" onClick={() => moveBlock(i, -1)} disabled={i === 0} aria-label={`Subir ${blockLabels[b.type]}`} className="icb text-tx2 disabled:opacity-30"><ChevronDownIcon size={20} className="rotate-180" /></button><button type="button" onClick={() => moveBlock(i, 1)} disabled={i === v.blocks.length - 1} aria-label={`Descer ${blockLabels[b.type]}`} className="icb -ml-2 text-tx2 disabled:opacity-30"><ChevronDownIcon size={20} /></button></span>
                        <span className="min-w-0 flex-1 font-semibold leading-snug">{blockLabels[b.type]}</span>
                        <button type="button" role="switch" aria-checked={b.visible} aria-label={`Mostrar ${blockLabels[b.type]}`} className="switch" onClick={() => patchBlock(i, { visible: !b.visible })}><span /></button>
                      </div>
                      <details className="group/d px-2"><summary className="flex min-h-10 cursor-pointer list-none items-center gap-1 text-sm font-semibold text-tx2 [&::-webkit-details-marker]:hidden">Ajustar<ChevronDownIcon size={16} className="transition-transform group-open/d:rotate-180" /></summary>
                        <div className="space-y-4 pb-3 pt-1"><BlockOptions b={b} onChange={(p) => patchBlock(i, p)} /><button type="button" onClick={() => removeBlock(i)} className="mini mini-bad"><TrashIcon size={16} />Remover esta parte</button></div>
                      </details>
                    </li>
                  ))}
                </ol>
                <label htmlFor="add-block" className="lbl mt-4">Acrescentar uma parte</label>
                <select id="add-block" value="" onChange={(e) => { const t = e.target.value as BlockType; if (t) setV((p) => ({ ...p, blocks: [...p.blocks, newBlock(t)] })); }} className="field"><option value="">Escolher</option>{(Object.keys(blockLabels) as BlockType[]).map((t) => <option key={t} value={t}>{blockLabels[t]}</option>)}</select>
              </section>
            )}
          </div>
        )}

        {tab === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="tagline" label="Frase de destaque" hint="É o título grande do site. Coloque *asteriscos* em volta de uma parte para ela ficar dourada." wide><GrowField id="tagline" value={v.tagline} onText={(x) => set("tagline", x)} maxLength={160} placeholder="Seu imóvel dos sonhos começa aqui" /></Field>
            <Field id="broker_name" label="Seu nome"><input {...bind("broker_name")} autoComplete="name" /></Field>
            <Field id="creci" label="CRECI" hint="Obrigatório em anúncio de imóvel."><input {...bind("creci")} placeholder="12345-F/SP" /></Field>
            <Field id="agency_name" label="Imobiliária, se tiver" wide><input {...bind("agency_name")} /></Field>
            <Field id="about" label="Sobre você" wide><textarea {...bind("about")} rows={6} maxLength={3000} placeholder="Há quanto tempo trabalha, em que região e como atende." /></Field>
            <Field id="stat_years" label="Anos de mercado" hint="Só aparece se você preencher."><input {...bind("stat_years")} maxLength={14} placeholder="12+" /></Field>
            <Field id="stat_deals" label="Negócios realizados" hint="Use só números verdadeiros."><input {...bind("stat_deals")} maxLength={14} placeholder="180+" /></Field>
          </div>
        )}

        {tab === 2 && (
          <div className="space-y-4">
            <BrokerPhotoField orgId={orgId} value={v.broker_photo_path} cutout={v.photo_cutout} onChange={(p, c) => setV((s) => ({ ...s, broker_photo_path: p, photo_cutout: p ? c : false }))} />
            <ImageField label="Logo" hint="Melhor com fundo transparente. Aparece no topo." orgId={orgId} kind="logo" value={v.logo_path} onChange={(p) => set("logo_path", p)} max={800} spec={PHOTO_SPECS.logo} />
            <ImageField label="Imagem de fundo" hint="Fica atrás do título, na página inicial." orgId={orgId} kind="hero" value={v.hero_image_path} onChange={(p) => set("hero_image_path", p)} max={1920} spec={PHOTO_SPECS.fundo} />
            <p className="hint">Ao enviar imagens, você declara ter o direito de usá-las e divulgá-las.</p>
          </div>
        )}

        {tab === 3 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="whatsapp" label="WhatsApp" hint="Com DDD. É o botão principal do site."><input {...bind("whatsapp")} type="tel" placeholder="(11) 91234-5678" /></Field>
            <Field id="contact_phone" label="Telefone"><input {...bind("contact_phone")} type="tel" /></Field>
            <Field id="whatsapp_message" label="Mensagem que já vai escrita" hint="O cliente toca no WhatsApp e este texto aparece pronto." wide><textarea {...bind("whatsapp_message")} rows={3} maxLength={300} placeholder="Olá! Vim pelo seu site e gostaria de mais informações." /></Field>
            <Field id="contact_email" label="E-mail"><input {...bind("contact_email")} type="email" /></Field>
            <Field id="address" label="Endereço do escritório, se tiver"><input {...bind("address")} /></Field>
            <h2 className="mt-3 text-lg sm:col-span-2">Redes sociais</h2>
            {socialNetworks.map((n) => <Field key={n.key} id={`social_${n.key}`} label={n.label}><input id={`social_${n.key}`} value={v.social[n.key] ?? ""} onChange={(e) => setV((p) => ({ ...p, social: { ...p.social, [n.key]: e.target.value } }))} className="field" placeholder={n.placeholder} autoCapitalize="none" autoCorrect="off" /></Field>)}
          </div>
        )}

        {tab === 4 && (
          <div className="space-y-6">
            <Field id="slug" label="Nome no endereço" hint="Letras minúsculas, números e hífen."><input {...bind("slug")} maxLength={40} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></Field>
            <div className="rounded-2xl bg-soft px-4 py-3"><p className="hint">Seu site fica em</p><p className="break-all font-semibold">{siteUrl.replace(/^https?:\/\//, "")}/s/{v.slug || "seunome"}</p>{published && v.slug !== live && <p className="bad mt-2 text-sm">Ao salvar, o endereço antigo para de funcionar. Avise quem já tem o link.</p>}</div>
            <div className="panel set"><div className="set-r"><GlobeIcon size={22} /><span><strong>{published ? "Site no ar" : "Site fora do ar"}</strong><small>{published ? "Qualquer pessoa com o link pode ver" : "Só você vê a prévia"}</small></span>{published ? <button type="button" className="mini mini-bad" disabled={pending} onClick={takeDown}>Tirar do ar</button> : <button type="button" className="mini mini-gold" disabled={pending} onClick={() => publish(true)}>Publicar</button>}</div></div>
          </div>
        )}

        <div className="formbar">
          {!published && <button type="button" className="btn btn-line" disabled={pending} onClick={() => publish(true)}>Publicar</button>}
          <button type="button" className="btn btn-gold" disabled={pending || !dirty} onClick={() => save()}>{pending && <span className="spin" />}{dirty ? "Salvar" : "Tudo salvo"}</button>
          {tab < TABS.length - 1 && <button type="button" className="btn btn-line btn-fit !px-3.5 lg:hidden" aria-label={`Ir para ${TABS[tab + 1]}`} onClick={() => go(tab + 1)}><ArrowRightIcon size={20} /></button>}
        </div>
      </div>
    </div>
  );
}

function LayoutThumb({ kind, on }: { kind: LayoutKey; on: boolean }) {
  const bar = "bg-[#64748B]", soft = "bg-[#D5DEE9]";
  return (
    <span aria-hidden="true" className={`block h-[5.5rem] overflow-hidden rounded-2xl bg-[#fff] transition-shadow ${on ? "shadow-[0_0_0_3px_var(--c-bg),0_0_0_5px_var(--c-goldline)]" : "shadow-[0_0_0_1px_var(--c-line2)]"}`}>
      {kind === "aquilae" && (<span className="relative block h-full bg-[#0F1318]"><span className="absolute left-3 top-5 block h-2 w-[46%] rounded bg-white/75" /><span className="absolute left-3 top-9 block h-2 w-[32%] rounded bg-[#CFB677]" /><span className="absolute bottom-0 right-3 block h-[3.75rem] w-9 rounded-t-full bg-[#CFB677]/75" /><span className="absolute bottom-3 left-3 block h-2.5 w-8 rounded bg-[#CFB677]" /></span>)}
      {kind === "classico" && (<><span className={`block h-11 ${bar} p-2.5`}><span className="block h-2 w-1/2 rounded bg-white/80" /></span><span className="mt-2 grid grid-cols-3 gap-1.5 px-2"><span className={`h-6 rounded ${soft}`} /><span className={`h-6 rounded ${soft}`} /><span className={`h-6 rounded ${soft}`} /></span></>)}
      {kind === "moderno" && (<span className="grid h-full grid-cols-2 items-center gap-2 p-2.5"><span className="space-y-1.5"><span className={`block h-2 w-full rounded ${bar}`} /><span className={`block h-2 w-2/3 rounded ${bar}`} /><span className={`block h-1.5 w-1/2 rounded ${soft}`} /></span><span className={`h-full rounded-lg ${soft}`} /></span>)}
      {kind === "vitrine" && (<><span className={`block h-6 ${bar}`} /><span className="mt-2 grid grid-cols-4 gap-1.5 px-2">{Array.from({ length: 8 }, (_, i) => <span key={i} className={`h-[1.375rem] rounded ${soft}`} />)}</span></>)}
      {kind === "livre" && (<span className="grid h-full grid-cols-2 gap-1.5 p-2.5"><span className={`rounded-md ${soft}`} /><span className="rounded-md border-2 border-dashed border-[#94A3B8]" /><span className="rounded-md border-2 border-dashed border-[#94A3B8]" /><span className={`rounded-md ${soft}`} /></span>)}
    </span>
  );
}

function BlockOptions({ b, onChange }: { b: Block; onChange: (p: Partial<Block>) => void }) {
  const f = (k: string) => `${b.id}-${k}`;
  const title = (label: string) => <div><label htmlFor={f("t")} className="lbl">{label}</label><input id={f("t")} value={b.title ?? ""} maxLength={120} onChange={(e) => onChange({ title: e.target.value })} className="field" /></div>;
  if (b.type === "hero") return <><Choice label="Estilo do banner" options={[["aquilae", "Foto em destaque"], ["full", "Grande"], ["split", "Foto ao lado"], ["compact", "Baixinho"]]} value={b.style ?? "full"} onChange={(k) => onChange({ style: k as Block["style"] })} />{title("Título, ou vazio para usar sua frase")}</>;
  if (b.type === "destaques" || b.type === "recentes") return (
    <>{title("Título")}
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor={f("n")} className="lbl">Quantos</label><select id={f("n")} value={b.count ?? 6} onChange={(e) => onChange({ count: Number(e.target.value) })} className="field">{[3, 4, 6, 8, 9, 12].map((n) => <option key={n} value={n}>{n} imóveis</option>)}</select></div>
        <div><label htmlFor={f("c")} className="lbl">Por linha</label><select id={f("c")} value={b.cols ?? 3} onChange={(e) => onChange({ cols: Number(e.target.value) as 2 | 3 | 4 })} className="field"><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></div>
      </div></>
  );
  if (b.type === "texto" || b.type === "vender") return <>{title(b.type === "vender" ? "Título, com *asteriscos* para dourar" : "Título")}<div><label htmlFor={f("x")} className="lbl">Texto</label><textarea id={f("x")} rows={3} value={b.text ?? ""} maxLength={1500} onChange={(e) => onChange({ text: e.target.value })} className="field" /></div></>;
  if (b.type === "cta_whatsapp") return <>{title("Chamada")}<div><label htmlFor={f("b")} className="lbl">Texto do botão</label><input id={f("b")} value={b.button ?? ""} maxLength={40} onChange={(e) => onChange({ button: e.target.value })} className="field" /></div></>;
  return title("Título, se quiser trocar");
}
