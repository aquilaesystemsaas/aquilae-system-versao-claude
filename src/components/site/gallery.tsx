"use client";

import { useEffect, useRef, useState } from "react";

type Img = { id: string; url: string; alt: string };

export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [i, setI] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null);
  const n = images.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    d.addEventListener("keydown", key);
    return () => d.removeEventListener("keydown", key);
  });

  if (n === 0) return <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-stone-100 text-stone-700">Sem fotos</div>;
  const cur = images[i];
  return (
    <div>
      <button type="button" onClick={() => dlg.current?.showModal()} className="group relative block w-full overflow-hidden rounded-2xl bg-stone-100" aria-label={`Ampliar foto ${i + 1} de ${n}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.url} alt={cur.alt} className="aspect-[16/10] w-full object-cover" />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-sm text-white">{i + 1} / {n}</span>
      </button>
      {n > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Miniaturas das fotos">
          {images.map((im, k) => (
            <li key={im.id} className="shrink-0">
              <button type="button" onClick={() => setI(k)} aria-label={`Ver foto ${k + 1}`} aria-current={k === i} className={`block overflow-hidden rounded-lg ring-2 ${k === i ? "ring-[var(--st)]" : "ring-transparent"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.url} alt="" loading="lazy" className="h-16 w-24 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog ref={dlg} aria-label={`Galeria de fotos: ${title}`} className="m-auto max-h-[92vh] w-[min(96vw,64rem)] rounded-2xl bg-black p-0 backdrop:bg-black/80">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.url} alt={cur.alt} className="max-h-[85vh] w-full object-contain" />
          <button type="button" onClick={() => dlg.current?.close()} className="absolute right-3 top-3 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">Fechar</button>
          {n > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white px-4 py-3 font-semibold text-black">←</button>
              <button type="button" onClick={() => go(1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white px-4 py-3 font-semibold text-black">→</button>
            </>
          )}
          <p className="bg-black px-4 py-2 text-center text-sm text-white" aria-live="polite">Foto {i + 1} de {n}</p>
        </div>
      </dialog>
    </div>
  );
}
