"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { checkPhoto, PHOTO_SPECS, specHint } from "@/lib/photo-specs";
import { CameraIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from "./icons";
import { toast, undoable } from "./ui/feedback";
import { Sheet } from "./ui/sheet";

export type Photo = { id: string; storage_path: string; is_cover: boolean; position: number; alt_text?: string | null };
type Up = { key: string; url: string };

const base = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-images/`;

/** Reduz a foto no navegador (máx. 1920px, WebP) para subir rápido e economizar espaço. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("falha"))), "image/webp", 0.85));
}

/** Fotos do anúncio: a primeira é a capa. Aparecem na hora, sobem três por vez, e arrastar muda a ordem. */
export function PhotoManager({ orgId, propertyId, initial, onChange, disabled }: {
  orgId: string; propertyId: string; initial: Photo[]; onChange?: (count: number) => void; disabled?: boolean;
}) {
  const [photos, setPhotos] = useState<Photo[]>(() => [...initial].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position));
  const [ups, setUps] = useState<Up[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const live = useRef(photos);
  const [supabase] = useState(() => createClient());
  const put = (list: Photo[]) => { live.current = list; setPhotos(list); };
  useEffect(() => { onChange?.(photos.length); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [photos.length]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const all = Array.from(files).filter((f) => f.type.startsWith("image/")).map((f) => ({ f, key: crypto.randomUUID(), url: URL.createObjectURL(f) }));
    if (input.current) input.current.value = "";
    setUps((u) => [...u, ...all.map(({ key, url }) => ({ key, url }))]);
    const bad: string[] = [];
    let failed = 0, next = 0;
    const first = live.current.length;
    const one = async (i: number) => {
      const { f, key, url } = all[i];
      try {
        const chk = await checkPhoto(f, PHOTO_SPECS.imovel);
        if (!chk.ok) { bad.push(chk.problem); return; }
        const blob = await shrink(f);
        const path = `${orgId}/${propertyId}/${crypto.randomUUID()}.webp`;
        const up = await supabase.storage.from("property-images").upload(path, blob, { contentType: "image/webp" });
        if (up.error) throw up.error;
        const cover = first === 0 && i === 0;
        const { data, error: dbErr } = await supabase.from("property_images")
          .insert({ organization_id: orgId, property_id: propertyId, storage_path: path, position: first + i, is_cover: cover })
          .select("id, storage_path, is_cover, position, alt_text").single();
        if (dbErr || !data) { await supabase.storage.from("property-images").remove([path]); throw dbErr; }
        put([...live.current, data as Photo].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position));
      } catch { failed++; } finally { setUps((u) => u.filter((x) => x.key !== key)); URL.revokeObjectURL(url); }
    };
    await Promise.all(Array.from({ length: Math.min(3, all.length) }, async () => { while (next < all.length) await one(next++); }));
    // se a primeira foto foi recusada, a capa passa a ser a primeira que entrou
    if (live.current.length && !live.current.some((p) => p.is_cover)) { const p = live.current[0]; await supabase.from("property_images").update({ is_cover: true }).eq("id", p.id); put(live.current.map((x) => ({ ...x, is_cover: x.id === p.id }))); }
    const ok = all.length - bad.length - failed;
    if (ok) toast(ok === 1 ? "Foto enviada" : `${ok} fotos enviadas`);
    if (bad.length || failed) setError([...bad, failed ? `${failed === 1 ? "Uma foto não subiu" : `${failed} fotos não subiram`}. Confira a internet e tente de novo.` : ""].filter(Boolean).join(" "));
  }

  /** Grava a ordem nova; a primeira vira capa. */
  async function order(list: Photo[]) {
    const old = live.current, now = list.map((x, i) => ({ ...x, position: i, is_cover: i === 0 }));
    put(now);
    const save = (x: Photo) => supabase.from("property_images").update({ position: x.position, is_cover: x.is_cover }).eq("id", x.id);
    const moved = now.filter((x) => { const o = old.find((y) => y.id === x.id); return !o || o.position !== x.position || o.is_cover !== x.is_cover; });
    // o banco aceita uma capa por imóvel: a antiga precisa sair antes de a nova entrar
    const leaving = moved.filter((x) => !x.is_cover && old.find((y) => y.id === x.id)?.is_cover);
    const first = await Promise.all(leaving.map(save));
    const res = first.some((r) => r.error) ? first : await Promise.all(moved.filter((x) => !leaving.includes(x)).map(save));
    if (res.some((r) => r.error)) { put(old); toast("Não deu para mudar a ordem. Tente de novo.", { bad: true }); }
  }
  const to = (from: number, dest: number) => { if (dest < 0 || dest >= photos.length || from === dest) return; const l = [...photos]; const [x] = l.splice(from, 1); l.splice(dest, 0, x); void order(l); };

  function remove(p: Photo) {
    setOpen(null);
    const old = live.current;
    put(old.filter((x) => x.id !== p.id).map((x, i) => ({ ...x, is_cover: i === 0 })));
    undoable({ text: "Foto removida", undo: () => put(old), run: async () => {
      const { error: e } = await supabase.from("property_images").delete().eq("id", p.id);
      if (e) return { ok: false, error: "Não foi possível remover a foto." };
      await supabase.storage.from("property-images").remove([p.storage_path]);
      const l = live.current;
      if (p.is_cover && l[0]) await supabase.from("property_images").update({ is_cover: true }).eq("id", l[0].id);
      return { ok: true };
    } });
  }

  const at = photos.findIndex((p) => p.id === open), cur = photos[at];
  return (
    <div>
      <input ref={input} id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="peer sr-only" disabled={disabled} onChange={(e) => void upload(e.target.files)} />
      {photos.length + ups.length === 0 ? (
        <label htmlFor="photos" className={`flex min-h-44 flex-col items-center justify-center gap-1 rounded-3xl border border-dashed border-hair2 bg-soft px-6 py-8 text-center transition-colors ${disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:border-gold"}`}>
          <span className="empty-i !mb-2"><CameraIcon size={24} /></span>
          <span className="font-semibold">Escolher as fotos</span><span className="hint">Pode selecionar várias. A primeira vira a capa.</span>
        </label>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:gap-3">
          {photos.map((p, i) => (
            <li key={p.id} className={`relative ${i === 0 ? "col-span-2 row-span-2" : ""} ${over === i && drag !== i ? "outline outline-2 outline-offset-2 outline-gold" : ""} rounded-2xl`} draggable onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; }} onDragOver={(e) => { e.preventDefault(); setOver(i); }} onDrop={(e) => { e.preventDefault(); if (drag !== null) to(drag, i); setDrag(null); setOver(null); }} onDragEnd={() => { setDrag(null); setOver(null); }}>
              <button type="button" className={`block h-full w-full overflow-hidden rounded-2xl transition-opacity ${drag === i ? "opacity-40" : ""} ${i === 0 ? "" : "aspect-square"}`} onClick={() => setOpen(p.id)} aria-label={`Foto ${i + 1}${i === 0 ? ", capa" : ""}. Abrir opções`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={base() + p.storage_path} alt="" loading="lazy" draggable={false} className="thumb h-full w-full !rounded-2xl" />
              </button>
              {i === 0 && <span className="pointer-events-none absolute left-2 top-2 rounded-lg bg-gold px-2 py-0.5 text-[0.8125rem] font-semibold text-ink">Capa</span>}
            </li>
          ))}
          {ups.map((u) => (
            <li key={u.key} className="relative aspect-square overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.url} alt="" className="h-full w-full object-cover opacity-45" /><span className="spin absolute left-1/2 top-1/2 -ml-2.5 -mt-2.5 !h-5 !w-5" /><span className="sr-only">Enviando</span>
            </li>
          ))}
          <li><label htmlFor="photos" className={`flex aspect-square h-full w-full flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-hair2 bg-soft text-sm font-semibold text-tx2 transition-colors ${disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:border-gold hover:text-tx"}`}><PlusIcon size={22} />Fotos</label></li>
        </ul>
      )}
      <p className="hint mt-2.5">{disabled ? "Confirme acima que você pode usar as imagens para liberar o envio." : photos.length > 1 ? "Toque numa foto para trocar a ordem, descrever ou remover." : specHint(PHOTO_SPECS.imovel).replace("×", " x ").replace("×", " x ")}</p>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-[color:var(--c-red-bg)] px-4 py-3 text-sm font-semibold text-[color:var(--c-red-tx)]">{error}</p>}

      <Sheet open={open !== null && Boolean(cur)} onClose={() => setOpen(null)} label="Opções da foto">{cur && (
        <div className="lg:pt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={base() + cur.storage_path} alt={cur.alt_text || `Foto ${at + 1} do imóvel`} className="max-h-[46dvh] w-full rounded-2xl bg-alt object-contain" />
          <div className="mt-3 flex items-center gap-2">
            <button type="button" className="icb shadow-[inset_0_0_0_1px_var(--c-line2)] disabled:opacity-35" disabled={at === 0} aria-label="Passar para antes" onClick={() => to(at, at - 1)}><ChevronLeftIcon size={20} /></button>
            <span className="hint num flex-1 text-center">{at + 1} de {photos.length}</span>
            <button type="button" className="icb shadow-[inset_0_0_0_1px_var(--c-line2)] disabled:opacity-35" disabled={at === photos.length - 1} aria-label="Passar para depois" onClick={() => to(at, at + 1)}><ChevronRightIcon size={20} /></button>
          </div>
          <label className="mt-3 block"><span className="lbl">O que aparece na foto</span>
            <input key={cur.id} className="field" defaultValue={cur.alt_text ?? ""} maxLength={200} placeholder="Sala com varanda e vista" onBlur={(e) => { const t = e.target.value.trim(); if (t === (cur.alt_text ?? "")) return; put(live.current.map((x) => (x.id === cur.id ? { ...x, alt_text: t || null } : x))); void supabase.from("property_images").update({ alt_text: t || null }).eq("id", cur.id).then(({ error: e2 }) => toast(e2 ? "Não deu para salvar a descrição." : "Descrição salva", { bad: Boolean(e2) })); }} />
            <span className="hint mt-1.5 block">Ajuda quem não enxerga e melhora sua posição no Google.</span></label>
          <div className="mt-5 grid grid-cols-2 gap-2.5"><button type="button" className="btn btn-gold" disabled={at === 0} onClick={() => { to(at, 0); setOpen(null); toast("Nova capa do anúncio"); }}>{at === 0 ? "É a capa" : "Usar como capa"}</button><button type="button" className="btn btn-danger" onClick={() => remove(cur)}><TrashIcon size={18} />Remover</button></div>
        </div>)}
      </Sheet>
    </div>
  );
}
