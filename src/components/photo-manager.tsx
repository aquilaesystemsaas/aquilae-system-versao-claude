"use client";

import { useRef, useState } from "react";
import { PHOTO_SPECS, checkPhoto, specHint } from "@/lib/photo-specs";
import { createClient } from "@/lib/supabase/client";

export type Photo = { id: string; storage_path: string; is_cover: boolean; position: number; alt_text?: string | null };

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

export function PhotoManager({ orgId, propertyId, initial, onChange, disabled }: {
  orgId: string; propertyId: string; initial: Photo[]; onChange?: (count: number) => void; disabled?: boolean;
}) {
  const [photos, setPhotos] = useState<Photo[]>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const update = (list: Photo[]) => { setPhotos(list); onChange?.(list.length); };

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    let list = photos;
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const rejected: string[] = [];
    for (let i = 0; i < arr.length; i++) {
      setBusy(`Enviando foto ${i + 1} de ${arr.length}...`);
      try {
        const chk = await checkPhoto(arr[i], PHOTO_SPECS.imovel);
        if (!chk.ok) { rejected.push(chk.problem); continue; }
        const blob = await shrink(arr[i]);
        const path = `${orgId}/${propertyId}/${crypto.randomUUID()}.webp`;
        const up = await supabase.storage.from("property-images").upload(path, blob, { contentType: "image/webp" });
        if (up.error) throw up.error;
        const { data, error: dbErr } = await supabase.from("property_images")
          .insert({ organization_id: orgId, property_id: propertyId, storage_path: path, position: list.length, is_cover: list.length === 0 })
          .select("id, storage_path, is_cover, position, alt_text").single();
        if (dbErr || !data) { await supabase.storage.from("property-images").remove([path]); throw dbErr; }
        list = [...list, data as Photo];
        update(list);
      } catch {
        setError("Não foi possível enviar uma das fotos. Use JPG, PNG ou WebP de até 8 MB.");
      }
    }
    if (rejected.length) setError(rejected.join(" "));
    setBusy(null);
    if (input.current) input.current.value = "";
  }

  async function makeCover(p: Photo) {
    await supabase.from("property_images").update({ is_cover: false }).eq("property_id", propertyId);
    await supabase.from("property_images").update({ is_cover: true, position: 0 }).eq("id", p.id);
    const others = photos.filter((x) => x.id !== p.id);
    await Promise.all(others.map((x, i) => supabase.from("property_images").update({ position: i + 1 }).eq("id", x.id)));
    update([{ ...p, is_cover: true, position: 0 }, ...others.map((x, i) => ({ ...x, is_cover: false, position: i + 1 }))]);
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= photos.length) return;
    const list = [...photos];
    [list[index], list[j]] = [list[j], list[index]];
    const reindexed = list.map((x, i) => ({ ...x, position: i }));
    await Promise.all(reindexed.map((x) => supabase.from("property_images").update({ position: x.position }).eq("id", x.id)));
    update(reindexed);
  }

  async function remove(p: Photo) {
    if (!confirm("Remover esta foto?")) return;
    await supabase.from("property_images").delete().eq("id", p.id);
    await supabase.storage.from("property-images").remove([p.storage_path]);
    let list = photos.filter((x) => x.id !== p.id);
    if (p.is_cover && list[0]) {
      await supabase.from("property_images").update({ is_cover: true }).eq("id", list[0].id);
      list = list.map((x, i) => ({ ...x, is_cover: i === 0 }));
    }
    update(list);
  }

  return (
    <div>
      <label htmlFor="photos" className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-white px-6 py-10 text-center transition-colors focus-within:border-ink focus-within:ring-2 focus-within:ring-gold ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-gold-dark"}`}>
        <span className="font-semibold">Clique para escolher as fotos</span>
        <span className="mt-1 text-sm text-muted">{disabled ? "Marque a declaração de direito de uso das imagens para liberar o envio." : "JPG, PNG ou WebP. Você pode selecionar várias de uma vez. A primeira será a capa."}</span>
        <span className="mt-1 text-sm text-muted">{specHint(PHOTO_SPECS.imovel)}</span>
      </label>
      <input ref={input} id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={!!busy || disabled} onChange={(e) => upload(e.target.files)} />
      {busy && <p role="status" className="mt-3 text-sm text-muted">{busy}</p>}
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      {photos.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-white">
              <div className="relative aspect-[4/3] bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={base() + p.storage_path} alt={p.alt_text || `Foto ${i + 1} do imóvel`} loading="lazy" className="h-full w-full object-cover" />
                {p.is_cover && <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-ink">Capa</span>}
              </div>
              <div className="px-2.5 pt-2.5">
                <label htmlFor={`alt-${p.id}`} className="sr-only">Descrição da foto {i + 1} para leitores de tela</label>
                <input id={`alt-${p.id}`} defaultValue={p.alt_text ?? ""} maxLength={200} placeholder="Descreva a foto (ex.: sala com sofá cinza)"
                  onBlur={(e) => { const t = e.target.value.trim(); if (t !== (p.alt_text ?? "")) supabase.from("property_images").update({ alt_text: t || null }).eq("id", p.id).then(() => update(photos.map((x) => x.id === p.id ? { ...x, alt_text: t || null } : x))); }}
                  className="field !px-3 !py-2 !text-sm" />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 text-sm">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Mover foto ${i + 1} para a esquerda`} className="inline-flex min-h-11 min-w-11 items-center justify-center text-muted hover:text-ink disabled:opacity-40">←</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label={`Mover foto ${i + 1} para a direita`} className="inline-flex min-h-11 min-w-11 items-center justify-center text-muted hover:text-ink disabled:opacity-40">→</button>
                {!p.is_cover && <button type="button" onClick={() => makeCover(p)} className="inline-flex min-h-11 items-center font-medium text-gold-dark hover:underline">Usar como capa</button>}
                <button type="button" onClick={() => remove(p)} className="ml-auto inline-flex min-h-11 items-center text-red-700 hover:underline">Remover</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
