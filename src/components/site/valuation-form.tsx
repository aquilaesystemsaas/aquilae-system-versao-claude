"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { submitValuation } from "@/app/s/[slug]/actions";
import { safe } from "@/lib/act";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { propertyTypes } from "@/lib/properties";
import { money } from "@/lib/money";
import { PHOTO_SPECS, checkPhoto } from "@/lib/photo-specs";
import { CameraIcon, CheckIcon, ChevronDownIcon, XIcon } from "../icons";
import { Turnstile } from "./turnstile";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(submitValuation, "Não deu para enviar. Confira a internet e tente de novo.");

type State = { error?: string; message?: string } | undefined;
const MAX_PHOTOS = 8;

/** "Quero vender meu imóvel": o proprietário envia dados e fotos; o pedido cai no painel do corretor. */
export function ValuationForm({ slug, base, orgId }: { slug: string; base: string; orgId: string }) {
  const [state, action, pending] = useActionState<State, FormData>(send, undefined);
  const [started] = useState(() => Date.now());
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [paths, setPaths] = useState("");
  const [submissionId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const done = Boolean(state?.message);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  async function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_PHOTOS) break;
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) continue;
      const chk = await checkPhoto(f, PHOTO_SPECS.proprietario);
      if (!chk.ok) { problems.push(chk.problem); continue; }
      next.push({ file: f, url: URL.createObjectURL(f) });
    }
    setFiles(next);
    setErr(problems.length ? problems.join(" ") : null);
  }
  const drop = (i: number) => setFiles((l) => { URL.revokeObjectURL(l[i].url); return l.filter((_, k) => k !== i); });

  // envia as fotos primeiro (direto ao armazenamento), depois o formulário com os caminhos
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (paths !== "" || files.length === 0) return; // já enviadas, ou sem fotos
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setErr(null);
    try {
      const sb = createClient();
      const out: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const blob = await shrinkImage(files[i].file, 1600, 0.82);
        const p = `${orgId}/${submissionId}/${i + 1}.webp`;
        const up = await sb.storage.from("submission-uploads").upload(p, blob, { contentType: "image/webp", upsert: true });
        if (up.error) throw up.error;
        out.push(p);
      }
      flushSync(() => setPaths(JSON.stringify(out)));
      form.requestSubmit();
    } catch { setErr("Não foi possível enviar as fotos agora. Tente novamente ou envie sem fotos."); }
    setBusy(false);
  }

  if (done) return <div role="status" className="panel px-6 py-10 text-center"><span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[color:var(--c-green-bg)] text-[color:var(--c-green-tx)]"><CheckIcon size={26} strokeWidth={2.2} /></span><p className="text-xl font-semibold tracking-[-0.025em]">Pedido enviado</p><p className="mx-auto mt-1 max-w-sm text-tx2">{state?.message}</p></div>;

  const full = files.length >= MAX_PHOTOS;
  return (
    <ActionForm ref={ref} action={action} onSubmit={onSubmit} className="panel space-y-4 p-5 text-tx md:p-6" aria-label="Pedido de avaliação do imóvel">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="started" value={started} />
      <input type="hidden" name="submission_id" value={submissionId} />
      <input type="hidden" name="photos" value={paths} />
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="v-name" className="lbl">Seu nome</label><input id="v-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" /></div>
        <div><label htmlFor="v-wa" className="lbl">Seu WhatsApp</label><input id="v-wa" name="phone" type="tel" inputMode="tel" required autoComplete="tel" className="field" placeholder="(11) 91234-5678" /></div>
        <div><label htmlFor="v-type" className="lbl">Tipo do imóvel</label><select id="v-type" name="property_type" className="field" defaultValue=""><option value="">Escolher</option>{Object.entries(propertyTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label htmlFor="v-hood" className="lbl">Bairro</label><input id="v-hood" name="neighborhood" maxLength={120} className="field" /></div>
      </div>

      <div>
        <p className="lbl" id="v-photos-l">Fotos, se tiver</p>
        <ul className="grid grid-cols-4 gap-2">
          {files.map((f, i) => (
            <li key={f.url} className="relative aspect-square overflow-hidden rounded-2xl bg-alt">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={`Foto ${i + 1} escolhida`} className="h-full w-full object-cover" />
              <button type="button" onClick={() => { drop(i); setPaths(""); }} aria-label={`Remover a foto ${i + 1}`} className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(8,13,20,.75)] text-white"><XIcon size={16} /></button>
            </li>
          ))}
          {!full && (
            <li className={files.length ? "" : "col-span-4"}>
              <label htmlFor="v-photos" className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-soft font-semibold text-tx2 shadow-[inset_0_0_0_1px_var(--c-line2)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--sa)] ${files.length ? "aspect-square flex-col text-sm" : "min-h-[4.5rem] px-4"}`}>
                <CameraIcon size={22} />{files.length ? "Mais" : "Escolher fotos do imóvel"}
                <input id="v-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ""; setPaths(""); }} className="sr-only" aria-labelledby="v-photos-l" />
              </label>
            </li>
          )}
        </ul>
        <p className="hint mt-1.5">Até {MAX_PHOTOS}. Fachada, sala, cozinha e quartos ajudam.</p>
      </div>

      <details className="group/m"><summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-tx2 [&::-webkit-details-marker]:hidden">Contar mais sobre o imóvel<ChevronDownIcon size={18} className="transition-transform group-open/m:rotate-180" /></summary>
        <div className="grid grid-cols-[1fr_5.5rem] gap-4 pt-2">
          <div><label htmlFor="v-city" className="lbl">Cidade</label><input id="v-city" name="city" maxLength={120} className="field" /></div>
          <div><label htmlFor="v-uf" className="lbl">UF</label><input id="v-uf" name="state" maxLength={2} autoCapitalize="characters" className="field uppercase" placeholder="SP" /></div>
          <div className="col-span-2"><label htmlFor="v-price" className="lbl">Quanto você acha que vale</label><div className="relative"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-tx2" aria-hidden="true">R$</span><input id="v-price" name="desired_price" inputMode="decimal" value={price} onChange={(e) => setPrice(money(e.target.value))} className="field num !pl-11" placeholder="0" /></div></div>
          <div className="col-span-2"><label htmlFor="v-desc" className="lbl">Como é o imóvel</label><textarea id="v-desc" name="description" rows={3} maxLength={2000} className="field" placeholder="Quartos, vagas, reforma, se está ocupado." /></div>
        </div>
      </details>

      <label className="flex items-start gap-3 text-sm leading-5 text-tx2"><input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 flex-none accent-[var(--sa)]" /><span>Aceito ser contatado sobre a avaliação, conforme a <Link href={`${base}/politica-de-privacidade`} className="font-semibold text-tx underline underline-offset-2" target="_blank">política de privacidade</Link>, e posso enviar estas fotos.</span></label>
      <Turnstile />
      <div aria-live="polite">{(state?.error || err) && <p role="alert" className="rounded-2xl bg-[color:var(--c-red-bg)] px-4 py-3 text-sm font-semibold text-[color:var(--c-red-tx)]">{state?.error || err}</p>}</div>
      <button type="submit" disabled={pending || busy} className="btn st-btn w-full">{(pending || busy) && <span className="spin" />}{busy ? "Enviando as fotos" : pending ? "Enviando" : "Pedir avaliação"}</button>
    </ActionForm>
  );
}
