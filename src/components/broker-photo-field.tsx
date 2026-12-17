"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { shrinkImage } from "@/lib/image";
import { cutOutPerson } from "@/lib/cutout";
import { siteAssetUrl } from "@/lib/site-shared";

type Mode = "photo" | "auto" | "ready";
const modes: { k: Mode; title: string; desc: string }[] = [
  { k: "photo", title: "Usar a foto como está", desc: "Aparece inteira, com o fundo original, dentro de uma moldura." },
  { k: "auto", title: "Recortar o fundo automaticamente", desc: "Fica só você, sem o fundo, em destaque no topo do site. Feito no seu aparelho." },
  { k: "ready", title: "Minha foto já está recortada", desc: "Para um PNG que você já recortou (fundo transparente)." },
];

/** Foto do corretor: o corretor escolhe, foto a foto, se quer recortar o fundo ou não. */
export function BrokerPhotoField({ orgId, value, cutout, onChange }: { orgId: string; value: string; cutout: boolean; onChange: (path: string, cutout: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("photo");
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [cut, setCut] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState<"cut" | "send" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const mk = (b: Blob) => { const u = URL.createObjectURL(b); urls.current.push(u); return u; };

  function pick(f: File | undefined) {
    if (!f) return;
    setErr(null); setCut(null); setFile(f); setOrigUrl(mk(f));
    setMode(f.type === "image/png" ? "photo" : "photo");
  }
  async function choose(m: Mode) {
    setMode(m); setErr(null);
    if (m === "auto" && file && !cut) {
      setBusy("cut");
      try { const blob = await cutOutPerson(file); setCut({ blob, url: mk(blob) }); }
      catch { setErr("Não foi possível recortar esta foto. Use a foto como está ou envie um PNG já recortado."); setMode("photo"); }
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
    <div className="min-w-0 space-y-3 md:col-span-3">
      <p className="text-sm font-medium">Sua foto</p>
      <div className="grid gap-4 sm:grid-cols-[11rem_1fr]">
        <div className={`flex h-48 items-end justify-center overflow-hidden rounded-xl ring-1 ring-line ${onGold ? "bg-[radial-gradient(ellipse_at_50%_30%,#4a3410,#0a0a0b_75%)]" : "bg-stone-100"}`}>
          {busy === "cut" ? <span className="m-auto px-3 text-center text-sm text-muted">Recortando… na 1ª vez pode demorar um pouco.</span>
            : preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Pré-visualização da sua foto" className={`h-full w-full ${onGold ? "object-contain object-bottom" : "object-cover"}`} />
            ) : <span className="m-auto text-sm text-muted">Sem foto</span>}
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="img-broker" className={`btn btn-dark !px-4 !py-2 focus-within:ring-2 focus-within:ring-gold ${busy ? "opacity-60" : "cursor-pointer"}`}>
              {current || file ? "Escolher outra foto" : "Escolher foto"}
              <input id="img-broker" type="file" accept="image/jpeg,image/png,image/webp" disabled={!!busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} className="sr-only" />
            </label>
            {!file && value && <button type="button" onClick={() => onChange("", false)} className="min-h-11 text-sm text-red-700 underline">Remover foto</button>}
          </div>

          {file ? (
            <>
              <div role="radiogroup" aria-label="O que fazer com o fundo da foto" className="space-y-2">
                {modes.map((m) => (
                  <button key={m.k} type="button" role="radio" aria-checked={mode === m.k} disabled={!!busy} onClick={() => choose(m.k)}
                    className={`block w-full rounded-xl p-3 text-left ring-2 transition-colors ${mode === m.k ? "ring-gold" : "ring-line hover:ring-gold/60"}`}>
                    <span className="block text-sm font-semibold">{m.title}</span>
                    <span className="block text-xs text-muted">{m.desc}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-gold !py-2.5" disabled={!!busy || (mode === "auto" && !cut)} onClick={send}>{busy === "send" ? "Enviando..." : "Usar esta foto"}</button>
                <button type="button" className="btn btn-ghost-dark !py-2.5" disabled={!!busy} onClick={() => { setFile(null); setCut(null); setOrigUrl(null); setErr(null); }}>Cancelar</button>
              </div>
            </>
          ) : value ? (
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={cutout} onChange={(e) => onChange(value, e.target.checked)} className="h-4 w-4 accent-[#E8B864]" />
              Esta foto está sem fundo (recortada)
            </label>
          ) : null}
          {!file && <p className="text-xs text-muted">Escolha, foto a foto, se quer recortar o fundo ou manter como está. Ao enviar, você declara ter o direito de usar a imagem.</p>}
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        </div>
      </div>
    </div>
  );
}
