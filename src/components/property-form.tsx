"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PhotoManager, type Photo } from "./photo-manager";
import { YouTubeEmbed } from "./consent-embed";
import { saveProperty, setPropertyStatus } from "@/app/app/imoveis/actions";
import { completeness, propertyTypes, purposes, publishBlockers, youtubeId, type PropertyInput } from "@/lib/properties";

type Feature = { id: string; name: string; category: string | null };
const steps = ["Básico", "Detalhes", "Localização", "Descrição", "Fotos"];

function Field({ label, hint, children, id }: { label: string; hint?: string; children: React.ReactNode; id: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PropertyForm({ orgId, propertyId, initial, features, photos: initialPhotos, status }: {
  orgId: string; propertyId: string | null; initial: PropertyInput; features: Feature[]; photos: Photo[]; status: string;
}) {
  const router = useRouter();
  const [id, setId] = useState(propertyId);
  const [v, setV] = useState<PropertyInput>(initial);
  const [step, setStep] = useState(0);
  const [photoCount, setPhotoCount] = useState(initialPhotos.length);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [cepBusy, setCepBusy] = useState(false);

  const set = <K extends keyof PropertyInput>(k: K, val: PropertyInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const bind = (k: keyof PropertyInput) => ({
    id: k, value: v[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never),
  });

  const score = useMemo(() => completeness({ ...v, photos: photoCount, features: v.feature_ids.length }), [v, photoCount]);
  const blockers = useMemo(() => publishBlockers({ ...v, photos: photoCount }), [v, photoCount]);
  const showSale = v.purpose !== "rent";
  const showRent = v.purpose !== "sale";
  const isLand = v.property_type === "land";

  const grouped = useMemo(() => {
    const m = new Map<string, Feature[]>();
    features.forEach((f) => m.set(f.category ?? "Outras", [...(m.get(f.category ?? "Outras") ?? []), f]));
    return [...m.entries()];
  }, [features]);

  async function lookupCep() {
    const cep = v.zip_code.replace(/\D/g, "");
    if (cep.length !== 8) return;
    setCepBusy(true);
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const d = await r.json();
      if (!d.erro) setV((p) => ({ ...p, street: d.logradouro || p.street, neighborhood: d.bairro || p.neighborhood, city: d.localidade || p.city, state: d.uf || p.state }));
    } catch { /* preenchimento manual */ } finally { setCepBusy(false); }
  }

  function save(after?: (savedId: string) => void) {
    setMsg(null);
    start(async () => {
      const r = await saveProperty(id, v);
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      setId(r.id);
      setMsg({ ok: true, text: "Alterações salvas." });
      after?.(r.id);
    });
  }

  function goTo(n: number) {
    if (n === 4 && !id) {
      // as fotos precisam de um imóvel salvo: cria o rascunho antes
      if (v.title.trim().length < 3) { setStep(0); return setMsg({ ok: false, text: "Informe o título do imóvel antes de enviar as fotos." }); }
      return save(() => setStep(4));
    }
    setStep(n);
  }

  function publish() {
    save((savedId) => start(async () => {
      const r = await setPropertyStatus(savedId, "published");
      if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Não foi possível publicar." });
      router.push("/app/imoveis");
      router.refresh();
    }));
  }

  const yt = youtubeId(v.video_url);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div>
        <ol className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mb-8 sm:flex-wrap sm:px-0" aria-label="Etapas do cadastro">
          {steps.map((s, i) => (
            <li key={s} className="shrink-0">
              <button type="button" onClick={() => goTo(i)} aria-current={i === step ? "step" : undefined}
                className={`min-h-11 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${i === step ? "bg-gold text-ink font-semibold" : "bg-white text-muted ring-1 ring-line hover:text-ink"}`}>
                {i + 1}. {s}
              </button>
            </li>
          ))}
        </ol>

        <div className="space-y-6 rounded-2xl border border-line bg-white p-4 sm:p-6 md:p-8">
          {step === 0 && (
            <>
              <Field id="title" label="Título do anúncio" hint="Ex.: Apartamento 3 quartos com varanda gourmet no Centro">
                <input {...bind("title")} maxLength={200} className="field" />
              </Field>
              <div className="grid gap-5 md:grid-cols-2">
                <Field id="property_type" label="Tipo de imóvel">
                  <select {...bind("property_type")} className="field">{Object.entries(propertyTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                </Field>
                <Field id="purpose" label="Finalidade">
                  <select {...bind("purpose")} className="field">{Object.entries(purposes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                </Field>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {showSale && <Field id="sale_price" label="Valor de venda (R$)"><input {...bind("sale_price")} inputMode="decimal" placeholder="850.000,00" className="field" /></Field>}
                {showRent && <Field id="rent_price" label="Valor do aluguel (R$/mês)"><input {...bind("rent_price")} inputMode="decimal" placeholder="3.500,00" className="field" /></Field>}
                <Field id="condo_fee" label="Condomínio (R$/mês)"><input {...bind("condo_fee")} inputMode="decimal" className="field" /></Field>
                <Field id="iptu" label="IPTU (R$/ano)"><input {...bind("iptu")} inputMode="decimal" className="field" /></Field>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <Field id="total_area" label="Área total (m²)"><input {...bind("total_area")} inputMode="decimal" className="field" /></Field>
                <Field id="built_area" label="Área construída / útil (m²)"><input {...bind("built_area")} inputMode="decimal" className="field" /></Field>
              </div>
              {!isLand && (
                <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
                  <Field id="bedrooms" label="Quartos"><input {...bind("bedrooms")} inputMode="numeric" className="field" /></Field>
                  <Field id="suites" label="Suítes"><input {...bind("suites")} inputMode="numeric" className="field" /></Field>
                  <Field id="bathrooms" label="Banheiros"><input {...bind("bathrooms")} inputMode="numeric" className="field" /></Field>
                  <Field id="parking_spaces" label="Vagas"><input {...bind("parking_spaces")} inputMode="numeric" className="field" /></Field>
                </div>
              )}
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={v.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="h-4 w-4 accent-[#CFB677]" />
                Destacar este imóvel no meu site
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-5 md:grid-cols-[12rem_1fr]">
                <Field id="zip_code" label="CEP" hint={cepBusy ? "Buscando endereço..." : "Preenche o endereço automaticamente"}>
                  <input {...bind("zip_code")} onBlur={lookupCep} inputMode="numeric" maxLength={9} placeholder="00000-000" className="field" />
                </Field>
                <Field id="street" label="Rua / Avenida"><input {...bind("street")} className="field" /></Field>
              </div>
              <div className="grid gap-5 md:grid-cols-[8rem_1fr]">
                <Field id="number" label="Número"><input {...bind("number")} className="field" /></Field>
                <Field id="complement" label="Complemento"><input {...bind("complement")} className="field" /></Field>
              </div>
              <div className="grid gap-5 md:grid-cols-[1fr_1fr_6rem]">
                <Field id="neighborhood" label="Bairro"><input {...bind("neighborhood")} className="field" /></Field>
                <Field id="city" label="Cidade"><input {...bind("city")} className="field" /></Field>
                <Field id="state" label="UF"><input {...bind("state")} maxLength={2} className="field uppercase" /></Field>
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={v.show_exact_address} onChange={(e) => set("show_exact_address", e.target.checked)} className="mt-1 h-4 w-4 accent-[#CFB677]" />
                <span>Mostrar o endereço exato no site<br /><span className="text-muted">Desmarcado, o site mostra só o bairro e uma região aproximada no mapa.</span></span>
              </label>
            </>
          )}

          {step === 3 && (
            <>
              <Field id="description" label="Descrição" hint={`${v.description.length} caracteres. Descrições com mais de 120 caracteres vendem melhor.`}>
                <textarea {...bind("description")} rows={8} className="field" placeholder="Conte o que torna este imóvel especial: acabamento, posição solar, vizinhança, diferenciais..." />
              </Field>
              <fieldset>
                <legend className="mb-3 text-sm font-medium">Características</legend>
                <div className="space-y-5">
                  {grouped.map(([cat, list]) => (
                    <div key={cat}>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{cat}</p>
                      <div className="flex flex-wrap gap-2">
                        {list.map((f) => {
                          const on = v.feature_ids.includes(f.id);
                          return (
                            <button key={f.id} type="button" aria-pressed={on}
                              onClick={() => set("feature_ids", on ? v.feature_ids.filter((x) => x !== f.id) : [...v.feature_ids, f.id])}
                              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${on ? "bg-gold text-ink font-semibold" : "bg-paper ring-1 ring-line hover:ring-gold"}`}>
                              {f.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 4 && (
            <>
              <label className="flex items-start gap-3 rounded-xl bg-paper p-4 text-sm ring-1 ring-line">
                <input type="checkbox" checked={v.images_rights} onChange={(e) => set("images_rights", e.target.checked)} className="mt-1 h-4 w-4 accent-[#CFB677]" />
                <span>Declaro que sou o autor das imagens ou tenho autorização do titular (proprietário, fotógrafo, construtora) para divulgá-las, e que as pessoas identificáveis nelas autorizaram o uso.</span>
              </label>
              {id ? <PhotoManager orgId={orgId} propertyId={id} initial={initialPhotos} onChange={setPhotoCount} disabled={!v.images_rights} />
                : <p className="text-muted">Salve o imóvel para enviar as fotos.</p>}
              <Field id="video_url" label="Vídeo do YouTube (opcional)" hint="Cole o link do vídeo de apresentação do imóvel.">
                <input {...bind("video_url")} placeholder="https://www.youtube.com/watch?v=..." className="field" />
              </Field>
              {yt && <YouTubeEmbed videoId={yt} title="Pré-visualização do vídeo do imóvel" />}
              {v.video_url && !yt && <p className="text-sm text-red-700">Esse link não parece ser do YouTube.</p>}
            </>
          )}
        </div>

        {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {step > 0 && <button type="button" className="btn btn-ghost-dark w-full sm:w-auto" onClick={() => goTo(step - 1)}>Voltar</button>}
          {step < 4 && <button type="button" className="btn btn-dark w-full sm:w-auto" onClick={() => goTo(step + 1)}>Próximo</button>}
          <button type="button" className="btn btn-ghost-dark w-full sm:w-auto" disabled={pending} onClick={() => save()}>{pending ? "Salvando..." : "Salvar"}</button>
          {step === 4 && status !== "published" && (
            <button type="button" className="btn btn-gold w-full sm:ml-auto sm:w-auto" disabled={pending || blockers.length > 0} onClick={publish}>Salvar e publicar</button>
          )}
          {step === 4 && status === "published" && <button type="button" className="btn btn-gold w-full sm:ml-auto sm:w-auto" disabled={pending} onClick={() => save(() => router.push("/app/imoveis"))}>Salvar e voltar</button>}
        </div>
        {step === 4 && status !== "published" && blockers.length > 0 && <p className="mt-3 text-sm text-muted">Para publicar, falta: {blockers.join(", ")}.</p>}
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-6">
        <p className="text-sm font-medium">Qualidade do anúncio</p>
        <p className="mt-1 font-display text-4xl">{score.score}<span className="text-lg text-muted">/100</span></p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={score.score} aria-valuemin={0} aria-valuemax={100} aria-label="Nota de completude">
          <div className="h-full bg-gold transition-all" style={{ width: `${score.score}%` }} />
        </div>
        {score.tips.length > 0 ? (
          <ul className="mt-4 space-y-2 text-sm text-muted">{score.tips.slice(0, 5).map((t) => <li key={t}>• {t}</li>)}</ul>
        ) : <p className="mt-4 text-sm text-emerald-800">Anúncio completo!</p>}
      </aside>
    </div>
  );
}
