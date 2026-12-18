"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { submitValuation } from "@/app/s/[slug]/actions";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { propertyTypes } from "@/lib/properties";
import { PHOTO_SPECS, checkPhoto, specHint } from "@/lib/photo-specs";
import { Turnstile } from "./turnstile";

type State = { error?: string; message?: string } | undefined;
const MAX_PHOTOS = 8;

/** "Quero vender meu imóvel": o proprietário envia dados e fotos; o pedido cai no painel do corretor. */
export function ValuationForm({ slug, base, orgId }: { slug: string; base: string; orgId: string }) {
  const [state, action, pending] = useActionState<State, FormData>(submitValuation, undefined);
  const [started] = useState(() => Date.now());
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [paths, setPaths] = useState("");
  const [submissionId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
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

  if (done) {
    return (
      <div role="status" className="rounded-2xl border border-black/10 bg-white p-8 text-center">
        <p className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold text-xl text-gold" aria-hidden="true">✓</p>
        <p className="font-display text-2xl font-semibold">Pedido enviado!</p>
        <p className="mt-2 text-slate-700">{state?.message}</p>
      </div>
    );
  }

  return (
    <form ref={ref} action={action} onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6" aria-label="Pedido de avaliação do imóvel">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="started" value={started} />
      <input type="hidden" name="submission_id" value={submissionId} />
      <input type="hidden" name="photos" value={paths} />
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><label htmlFor="v-name" className="text-sm font-medium">Seu nome</label><input id="v-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" placeholder="Como posso te chamar?" /></div>
        <div className="space-y-1.5"><label htmlFor="v-wa" className="text-sm font-medium">Seu WhatsApp</label><input id="v-wa" name="phone" type="tel" required autoComplete="tel" className="field" placeholder="(11) 91234-5678" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><label htmlFor="v-type" className="text-sm font-medium">Tipo do imóvel</label>
          <select id="v-type" name="property_type" className="field" defaultValue=""><option value="">Selecione</option>{Object.entries(propertyTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div className="space-y-1.5"><label htmlFor="v-hood" className="text-sm font-medium">Bairro</label><input id="v-hood" name="neighborhood" maxLength={120} className="field" placeholder="Ex.: Centro" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_6rem_1fr]">
        <div className="space-y-1.5"><label htmlFor="v-city" className="text-sm font-medium">Cidade</label><input id="v-city" name="city" maxLength={120} className="field" /></div>
        <div className="space-y-1.5"><label htmlFor="v-uf" className="text-sm font-medium">UF</label><input id="v-uf" name="state" maxLength={2} className="field uppercase" placeholder="SP" /></div>
        <div className="space-y-1.5"><label htmlFor="v-price" className="text-sm font-medium">Quanto acha que vale? <span className="font-normal text-muted">(opcional)</span></label><input id="v-price" name="desired_price" inputMode="decimal" className="field" placeholder="R$ 0,00" /></div>
      </div>
      <div className="space-y-1.5"><label htmlFor="v-desc" className="text-sm font-medium">Conte um pouco sobre o imóvel <span className="font-normal text-muted">(opcional)</span></label><textarea id="v-desc" name="description" rows={3} maxLength={2000} className="field" /></div>

      <div className="space-y-2">
        <p className="text-sm font-medium" id="v-photos-l">Fotos do imóvel <span className="font-normal text-muted">(opcional, até {MAX_PHOTOS})</span></p>
        <label htmlFor="v-photos" className={`block cursor-pointer rounded-xl border-2 border-dashed border-gold/40 p-5 text-center text-sm text-muted transition-colors hover:border-gold ${files.length >= MAX_PHOTOS ? "opacity-50" : ""}`}>
          <span className="font-medium text-gold-dark">Toque para escolher as fotos</span><br />fachada, sala, cozinha e quartos ajudam<br /><span className="text-xs">{specHint(PHOTO_SPECS.proprietario)}</span>
          <input id="v-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={files.length >= MAX_PHOTOS || busy} onChange={(e) => { add(e.target.files); e.target.value = ""; setPaths(""); }} className="sr-only" aria-labelledby="v-photos-l" />
        </label>
        {files.length > 0 && (
          <ul className="grid grid-cols-4 gap-2">
            {files.map((f, i) => (
              <li key={f.url} className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={`Foto ${i + 1} escolhida`} className="h-full w-full object-cover" />
                <button type="button" onClick={() => { drop(i); setPaths(""); }} aria-label={`Remover foto ${i + 1}`} className="absolute right-0.5 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white">×</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[#CFB677]" />
        <span>Concordo em ser contatado(a) sobre a avaliação e que meus dados e fotos sejam tratados conforme a <Link href={`${base}/politica-de-privacidade`} className="font-medium underline" target="_blank">política de privacidade</Link>. Tenho direito de enviar estas fotos.</span>
      </label>
      <Turnstile />
      <div aria-live="polite">
        {(state?.error || err) && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{state?.error || err}</p>}
      </div>
      <button type="submit" disabled={pending || busy} className="btn btn-gold w-full !py-3.5 uppercase tracking-widest">{busy ? "Enviando fotos..." : pending ? "Enviando..." : "Quero avaliar meu imóvel"}</button>
    </form>
  );
}
