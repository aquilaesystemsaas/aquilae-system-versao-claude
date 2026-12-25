"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { cutOutPerson } from "@/lib/cutout";
import { siteAssetUrl } from "@/lib/site-shared";
import { PHOTO_SPECS, checkPhoto, specHint } from "@/lib/photo-specs";
import { CameraIcon, CheckIcon } from "./icons";
import { Toggle } from "./ui/inputs";

type Mode = "photo" | "auto" | "ready";
const modes: { k: Mode; title: string; desc: string }[] = [
  { k: "photo", title: "Como está", desc: "Com o fundo original, dentro de uma moldura." },
  { k: "auto", title: "Recortar o fundo", desc: "Fica só você, em destaque no topo. O recorte é feito no seu aparelho." },
  { k: "ready", title: "Já está recortada", desc: "Para um PNG com fundo transparente." },
];

/** Foto do corretor: o corretor escolhe, foto a foto, se quer recortar o fundo ou não. */
export function BrokerPhotoField({ orgId, value, cutout, onChange }: { orgId: string; value: string; cutout: boolean; onChange: (path: string, cutout: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("photo");
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [cut, setCut] = useState<{ blob: Blob; url: string; method: "ia" | "fundo-liso" } | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [busy, setBusy] = useState<"cut" | "send" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const mk = (b: Blob) => { const u = URL.createObjectURL(b); urls.current.push(u); return u; };

  async function pick(f: File | undefined) {
    if (!f) return;
    const chk = await checkPhoto(f, PHOTO_SPECS.corretor);
    if (!chk.ok) { setErr(chk.problem); setDetail(null); return; }
    setErr(null); setDetail(null); setCut(null); setFile(f); setOrigUrl(mk(f));
    setMode("photo");
  }
  async function choose(m: Mode) {
    setMode(m); setErr(null);
    if (m === "auto" && file && !cut) {
      setBusy("cut");
      try { const r = await cutOutPerson(file); setCut({ blob: r.blob, url: mk(r.blob), method: r.method }); }
      catch (e) { setErr("Não foi possível recortar esta foto automaticamente. Use a foto como está ou envie um PNG já recortado."); setDetail(e instanceof Error ? e.message : String(e)); setMode("photo"); }
      setBusy(null);
    }
  }
  async function send() {
    if (!file) return;
    setBusy("send"); setErr(null);
    try {
      const blob = mode === "auto" && cut ? cut.blob : await shrinkImage(file, 1400);
      const ext = blob.type === "image/png" ? "png" : "webp";
      const path = `${orgId}/broker-${crypto.randomUUID()}.${ext}`;
      const supabase = createClient();
      const up = await supabase.storage.from("site-assets").upload(path, blob, { contentType: blob.type || "image/webp" });
      if (up.error) throw up.error;
      if (value) await supabase.storage.from("site-assets").remove([value]);
      onChange(path, mode !== "photo");
      setFile(null); setCut(null); setOrigUrl(null);
    } catch { setErr("Não foi possível enviar a foto. Use JPG, PNG ou WebP de até 5 MB."); }
    setBusy(null);
  }

  const current = siteAssetUrl(value);
  const preview = file ? (mode === "auto" ? cut?.url ?? null : origUrl) : current;
  const onGold = file ? mode !== "photo" : cutout;

  return (
    <div className="panel p-4">
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
        <div className={`flex h-[8.125rem] items-end justify-center overflow-hidden rounded-2xl sm:h-[11.25rem] ${onGold ? "bg-[#131D29]" : "bg-alt"}`}>
          {busy === "cut" ? <span className="m-auto flex flex-col items-center gap-2 px-2 text-center text-sm text-[#AEBAC9]"><span className="spin" />Recortando. Na primeira vez pode levar 1 minuto.</span>
            : preview
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={preview} alt="Prévia da sua foto" className={`h-full w-full ${onGold ? "object-contain object-bottom" : "object-cover"}`} /> : <span className="m-auto text-muted"><CameraIcon size={26} /></span>}
        </div>
        <div className="min-w-0 self-center">
          <p className="set-t">Sua foto</p><p className="hint">{file ? "Como você quer que ela apareça?" : "Aparece no topo e em Sobre você. De frente e com boa luz funciona melhor."}</p>
          {!file && <div className="mt-3 flex flex-wrap items-center gap-2">
            <label htmlFor="img-broker" className={`mini !min-h-11 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[color:var(--c-goldline)] ${busy ? "opacity-60" : "cursor-pointer"} ${current ? "" : "mini-on"}`}>
              {current ? "Trocar" : "Escolher foto"}
              <input id="img-broker" type="file" accept="image/jpeg,image/png,image/webp" disabled={!!busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} className="sr-only" />
            </label>
            {value && <button type="button" onClick={() => onChange("", false)} className="mini mini-bad !min-h-11">Remover</button>}
          </div>}
        </div>
      </div>
      {file && (
        <>
          <div role="radiogroup" aria-label="O que fazer com o fundo da foto" className="mt-4 space-y-2">
            {modes.map((m) => (
              <button key={m.k} type="button" role="radio" aria-checked={mode === m.k} disabled={!!busy} onClick={() => void choose(m.k)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${mode === m.k ? "shadow-[inset_0_0_0_2px_var(--c-goldline)]" : "shadow-[inset_0_0_0_1px_var(--c-line2)]"}`}>
                <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full ${mode === m.k ? "bg-strong text-[color:var(--c-strong-tx)]" : "shadow-[inset_0_0_0_2px_var(--c-line2)]"}`}>{mode === m.k && <CheckIcon size={15} strokeWidth={2.6} />}</span>
                <span className="min-w-0"><span className="block font-semibold leading-snug">{m.title}</span><span className="hint block">{m.desc}</span></span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" className="btn btn-gold flex-1" disabled={!!busy || (mode === "auto" && !cut)} onClick={() => void send()}>{busy === "send" && <span className="spin" />}{busy === "send" ? "Enviando" : "Usar esta foto"}</button>
            <button type="button" className="btn btn-line" disabled={!!busy} onClick={() => { setFile(null); setCut(null); setOrigUrl(null); setErr(null); }}>Cancelar</button>
          </div>
          {mode === "auto" && cut?.method === "fundo-liso" && <p className="hint mt-3">Recortei pelo fundo liso da foto. Confira as bordas; se não gostar, use a foto como está.</p>}
        </>
      )}
      {!file && value && <div className="mt-4 border-t border-line pt-3.5"><Toggle on={cutout} onChange={(x) => onChange(value, x)} title="Foto sem fundo" text="Ligue se a pessoa está recortada." /></div>}
      {err ? <p role="alert" className="bad mt-3 text-sm">{err}</p> : !file && <p className="hint mt-3">{specHint(PHOTO_SPECS.corretor)}</p>}
      {detail && <p className="hint mt-1 break-words">Detalhe técnico: {detail}</p>}
    </div>
  );
}
