"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveProperty, setPropertyStatus } from "@/app/app/imoveis/actions";
import { act } from "@/lib/act";
import { completeness, propertyTypes, publishBlockers, stepKeys, youtubeId, type PropertyInput } from "@/lib/properties";
import { YouTubeEmbed } from "./consent-embed";
import { CheckIcon, ChevronLeftIcon } from "./icons";
import { PhotoManager, type Photo } from "./photo-manager";
import { toast } from "./ui/feedback";
import { Choice, Money, Stepper, Toggle } from "./ui/inputs";
import { GrowField } from "./ui/grow";

type Feature = { id: string; name: string; category: string | null };
const steps = ["O básico", "Detalhes", "Endereço", "Descrição", "Fotos"];
const cats: Record<string, string> = { lazer: "Lazer", estrutura: "Estrutura", conforto: "Conforto", seguranca: "Segurança", condicoes: "Condições" };

export function PropertyForm({ orgId, propertyId, initial, features, photos: initialPhotos, status, start: first = 0 }: {
  orgId: string; propertyId: string | null; initial: PropertyInput; features: Feature[]; photos: Photo[]; status: string; /** etapa em que abre */ start?: number;
}) {
  const router = useRouter();
  const id = propertyId;
  const [v, setV] = useState<PropertyInput>(initial);
  const [step, setStep] = useState(first);
  const [photoCount, setPhotoCount] = useState(initialPhotos.length);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const [cepBusy, setCepBusy] = useState(false);
  const saved = useRef(JSON.stringify(initial));
  const cep = useRef(initial.zip_code.replace(/\D/g, ""));
  const top = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = tabs.current, e = b?.querySelector<HTMLElement>('[aria-selected="true"]'); if (b && e) b.scrollTo({ left: e.offsetLeft - b.clientWidth / 2 + e.clientWidth / 2, behavior: "smooth" }); }, [step]);
  const dirty = JSON.stringify(v) !== saved.current;

  const set = <K extends keyof PropertyInput>(k: K, val: PropertyInput[K]) => { setErr(""); setV((p) => ({ ...p, [k]: val })); };
  const bind = (k: keyof PropertyInput) => ({ id: k, value: v[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never) });

  const score = useMemo(() => completeness({ ...v, photos: photoCount, features: v.feature_ids.length }), [v, photoCount]);
  const blockers = useMemo(() => publishBlockers({ ...v, photos: photoCount }), [v, photoCount]);
  const land = v.property_type === "land";
  const done = [Boolean(v.title && (v.sale_price || v.rent_price)), Boolean((v.total_area || v.built_area) && (land || Number(v.bedrooms) > 0)), Boolean(v.city && v.neighborhood), v.description.trim().length >= 120, photoCount >= 5];
  const grouped = useMemo(() => { const m = new Map<string, Feature[]>(); features.forEach((f) => m.set(f.category ?? "Outras", [...(m.get(f.category ?? "Outras") ?? []), f])); const o = Object.keys(cats); return [...m.entries()].sort((a, b) => o.indexOf(a[0]) - o.indexOf(b[0])); }, [features]);

  useEffect(() => { // não perde o que foi digitado ao fechar a aba
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  useEffect(() => { // CEP completo: preenche o endereço sozinho
    const c = v.zip_code.replace(/\D/g, "");
    if (c.length !== 8 || c === cep.current) return;
    cep.current = c; setCepBusy(true);
    fetch(`https://viacep.com.br/ws/${c}/json/`).then((r) => r.json()).then((d) => { if (!d.erro) setV((p) => ({ ...p, street: d.logradouro || p.street, neighborhood: d.bairro || p.neighborhood, city: d.localidade || p.city, state: d.uf || p.state })); }).catch(() => { /* a pessoa preenche */ }).finally(() => setCepBusy(false));
  }, [v.zip_code]);

  const show = (n: number) => { setStep(n); setErr(""); const e = top.current; if (e && e.getBoundingClientRect().top < 0) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 76 }); };
  /** Imóvel novo: cria o rascunho e continua na ficha dele, na etapa pedida. */
  function save(after?: (savedId: string) => void, quiet = false, stay = step) {
    setErr("");
    const snap = JSON.stringify(v);
    start(async () => {
      const r = await act(saveProperty(id, v));
      if (!r.ok) { setErr(r.error); if (/título/i.test(r.error)) setStep(0); return; }
      saved.current = snap; setV((x) => ({ ...x }));
      if (after) { after(r.id); return; }
      if (!id) { toast("Rascunho criado"); router.replace(`/app/imoveis/${r.id}?etapa=${stepKeys[stay]}`); return; }
      if (!quiet) toast("Salvo");
    });
  }
  function goTo(n: number) {
    if (n === step) return;
    // com o imóvel criado, trocar de etapa já salva; as fotos precisam dele criado
    if (!id && n === 4) { if (v.title.trim().length < 3) { setStep(0); setErr("Dê um nome ao anúncio antes de enviar as fotos."); return; } save(undefined, true, 4); return; }
    show(n);
    if (id && dirty && v.title.trim().length >= 3) save(undefined, true);
  }
  function publish() {
    save((savedId) => start(async () => {
      const r = await act(setPropertyStatus(savedId, "published"));
      if (!r.ok) { setErr(r.error ?? "Não foi possível publicar."); return; }
      toast("Publicado"); router.push("/app/imoveis");
    }), true);
  }
  const yt = youtubeId(v.video_url);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-start lg:gap-7 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-10" ref={top}>
      <div className="min-w-0">
        <div ref={tabs} className="tabs" role="tablist" aria-label="Etapas do cadastro">
          {steps.map((s, i) => <button key={s} type="button" role="tab" aria-selected={i === step} onClick={() => goTo(i)}>{done[i] && <CheckIcon size={15} strokeWidth={2.6} className="text-good" />}{s}</button>)}
        </div>

        <div className="space-y-5" key={step}>
          {step === 0 && (
            <>
              <div><label htmlFor="title" className="lbl">Nome do anúncio</label><GrowField id="title" value={v.title} onText={(x) => set("title", x)} maxLength={200} placeholder="Ex.: Casa com piscina" /></div>
              <div><span className="lbl">Tipo</span><Choice label="Tipo de imóvel" value={v.property_type} onChange={(k) => set("property_type", k)} options={Object.entries(propertyTypes).map(([k, l]) => [k, l.split(" / ")[0]])} /></div>
              <div><span className="lbl">Para</span><div className="seg" role="group" aria-label="Finalidade">{[["sale", "Venda"], ["rent", "Aluguel"], ["both", "Os dois"]].map(([k, l]) => <button key={k} type="button" aria-pressed={v.purpose === k} onClick={() => set("purpose", k)}>{l}</button>)}</div></div>
              <div className="grid gap-4 sm:grid-cols-2">
                {v.purpose !== "rent" && <Money id="sale_price" label="Valor de venda" value={v.sale_price} onChange={(x) => set("sale_price", x)} />}
                {v.purpose !== "sale" && <Money id="rent_price" label="Aluguel por mês" value={v.rent_price} onChange={(x) => set("rent_price", x)} />}
                <Money id="condo_fee" label="Condomínio por mês" value={v.condo_fee} onChange={(x) => set("condo_fee", x)} placeholder="Se tiver" />
                <Money id="iptu" label="IPTU por ano" value={v.iptu} onChange={(x) => set("iptu", x)} placeholder="Se souber" />
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div><label htmlFor="total_area" className="lbl">Área total</label><div className="relative"><input {...bind("total_area")} inputMode="decimal" className="field num !pr-11" /><span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-tx2" aria-hidden="true">m²</span></div></div>
                <div><label htmlFor="built_area" className="lbl">Área construída</label><div className="relative"><input {...bind("built_area")} inputMode="decimal" className="field num !pr-11" /><span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-tx2" aria-hidden="true">m²</span></div></div>
              </div>
              {!land && <div className="panel divide-y divide-hair px-4 py-1.5 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0 sm:px-5">{([["bedrooms", "Quartos"], ["suites", "Suítes"], ["bathrooms", "Banheiros"], ["parking_spaces", "Vagas"]] as const).map(([k, l]) => <Stepper key={k} label={l} value={v[k]} onChange={(x) => set(k, x)} />)}</div>}
              <Toggle on={v.is_featured} onChange={(x) => set("is_featured", x)} title="Destacar no meu site" text="Aparece antes dos outros na página inicial." />
            </>
          )}
          {step === 2 && (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-4 sm:grid-cols-[11rem_minmax(0,1fr)_5.5rem] lg:grid-cols-[minmax(0,1fr)_5.5rem] xl:grid-cols-[11rem_minmax(0,1fr)_5.5rem]">
                <div className="col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-1"><label htmlFor="zip_code" className="lbl">CEP</label><div className="relative"><input {...bind("zip_code")} inputMode="numeric" maxLength={9} placeholder="Preenche o resto" className="field num" />{cepBusy && <span className="spin absolute right-4 top-1/2 -mt-2 text-muted" />}</div></div>
                <div><label htmlFor="city" className="lbl">Cidade</label><input {...bind("city")} className="field" /></div>
                <div><label htmlFor="state" className="lbl">UF</label><input {...bind("state")} maxLength={2} className="field uppercase" /></div>
              </div>
              <div><label htmlFor="neighborhood" className="lbl">Bairro</label><input {...bind("neighborhood")} className="field" /></div>
              <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-4"><div><label htmlFor="street" className="lbl">Rua</label><input {...bind("street")} className="field" /></div><div><label htmlFor="number" className="lbl">Número</label><input {...bind("number")} className="field" /></div></div>
              <div><label htmlFor="complement" className="lbl">Complemento</label><input {...bind("complement")} className="field" placeholder="Apto, bloco, casa" /></div>
              <Toggle on={v.show_exact_address} onChange={(x) => set("show_exact_address", x)} title="Mostrar o endereço exato no site" text="Desligado, o site mostra só o bairro e uma região aproximada no mapa." />
            </>
          )}
          {step === 3 && (
            <>
              <div><label htmlFor="description" className="lbl">Descrição</label><textarea {...bind("description")} rows={8} className="field !min-h-[12rem]" placeholder="Conte o que torna este imóvel especial: acabamento, luz, vizinhança, o que tem por perto." />
                <p className="hint mt-1.5">{v.description.trim().length >= 120 ? <span className="good">Bom tamanho.</span> : `Faltam ${120 - v.description.trim().length} letras para um bom texto.`}</p></div>
              {grouped.map(([cat, list]) => (
                <fieldset key={cat}><legend className="lbl">{cats[cat] ?? cat}</legend>
                  <div className="opts">{list.map((f) => { const on = v.feature_ids.includes(f.id); return <button key={f.id} type="button" className="opt !min-h-10 !px-3 !text-sm" aria-pressed={on} onClick={() => set("feature_ids", on ? v.feature_ids.filter((x) => x !== f.id) : [...v.feature_ids, f.id])}>{f.name}</button>; })}</div>
                </fieldset>
              ))}
            </>
          )}
          {step === 4 && (
            <>
              <div className="panel px-4 py-3.5 sm:px-5"><Toggle on={v.images_rights} onChange={(x) => set("images_rights", x)} title="Posso usar estas imagens" text="Declaro que sou o autor das imagens ou tenho autorização do titular (proprietário, fotógrafo, construtora) para divulgá-las, e que as pessoas identificáveis nelas autorizaram o uso." /></div>
              {id ? <PhotoManager orgId={orgId} propertyId={id} initial={initialPhotos} onChange={setPhotoCount} disabled={!v.images_rights} /> : <p className="text-tx2">Salve o imóvel para enviar as fotos.</p>}
              <div><label htmlFor="video_url" className="lbl">Vídeo do YouTube</label><input {...bind("video_url")} inputMode="url" placeholder="Cole o link, se tiver" className="field" />{v.video_url && !yt && <p className="mt-1.5 text-sm bad">Esse link não parece ser do YouTube.</p>}</div>
              {yt && <YouTubeEmbed videoId={yt} title="Vídeo do imóvel" />}
            </>
          )}
        </div>
        {err && <p role="alert" className="mt-4 bad">{err}</p>}
        {step === 4 && status !== "published" && blockers.length > 0 && <p className="mt-4 text-tx2">Para publicar falta: {blockers.join(", ").replace("declaração de direito de uso das imagens", "confirmar o uso das imagens")}.</p>}

        <div className="mt-7 lg:hidden"><Score score={score} /></div>
        <div className="formbar">
          {step > 0 && <button type="button" className="btn btn-line btn-fit !px-3.5 lg:!min-w-0" onClick={() => goTo(step - 1)} aria-label="Etapa anterior"><ChevronLeftIcon size={20} /></button>}
          <button type="button" className="btn btn-line" disabled={pending || (!dirty && Boolean(id))} onClick={() => save()}>{pending ? <span className="spin" /> : null}{!dirty && id ? "Salvo" : "Salvar"}</button>
          {step < 4 ? <button type="button" className="btn btn-gold" onClick={() => goTo(step + 1)}>Próximo</button>
            : status === "published" ? <button type="button" className="btn btn-gold" disabled={pending} onClick={() => save(() => router.push("/app/imoveis"))}>Concluir</button>
              : <button type="button" className="btn btn-gold" disabled={pending || blockers.length > 0} onClick={publish}>Publicar</button>}
        </div>
      </div>
      <aside className="panel hidden p-5 lg:sticky lg:top-24 lg:block"><Score score={score} /></aside>
    </div>
  );
}

function Score({ score }: { score: { score: number; tips: string[] } }) {
  return (
    <div>
      <p className="flex items-baseline justify-between"><span className="font-semibold">Seu anúncio</span><span className="num text-tx2"><strong className="text-[1.375rem] font-semibold tracking-[-0.03em] text-tx">{score.score}</strong> de 100</span></p>
      <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-hair2" role="progressbar" aria-valuenow={score.score} aria-valuemin={0} aria-valuemax={100} aria-label="Qualidade do anúncio"><div className="h-full rounded-full bg-[color:var(--c-goldline)] transition-[width] duration-500" style={{ width: `${score.score}%` }} /></div>
      {score.tips.length > 0 ? <ul className="mt-3 space-y-1.5 text-sm text-tx2">{score.tips.slice(0, 3).map((t) => <li key={t}>{t}</li>)}</ul> : <p className="mt-3 text-sm good">Anúncio completo.</p>}
    </div>
  );
}
