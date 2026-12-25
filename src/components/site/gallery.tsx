"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "../icons";

type Img = { id: string; url: string; alt: string };

/** Fotos do imóvel: desliza com o dedo no celular, mosaico no computador, tela cheia ao tocar. */
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const strip = useRef<HTMLDivElement>(null), dlg = useRef<HTMLDialogElement>(null), view = useRef<HTMLDivElement>(null);
  const n = images.length;
  const at = (e: HTMLDivElement) => Math.round(e.scrollLeft / Math.max(1, e.clientWidth));
  const jump = (k: number, smooth = true) => { const v = view.current; if (v) v.scrollTo({ left: Math.max(0, Math.min(n - 1, k)) * v.clientWidth, behavior: smooth ? "smooth" : "auto" }); };
  const show = (k: number) => { setI(k); setOpen(true); };

  useEffect(() => { const d = dlg.current; if (!open || !d) return; d.showModal(); jump(i, false); /* abre na foto tocada */ }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { dlg.current?.close(); setOpen(false); const s = strip.current; if (s && s.scrollWidth > s.clientWidth + 4) s.scrollTo({ left: i * s.clientWidth }); };

  if (n === 0) return <div className="flex aspect-[16/10] items-center justify-center bg-alt text-tx2 lg:aspect-[3/1] lg:rounded-3xl">Fotos em breve</div>;
  return (
    <div className="relative">
      <div ref={strip} className="gal" data-n={Math.min(n, 5)} onScroll={(e) => { const s = e.currentTarget; if (!open && s.scrollWidth > s.clientWidth + 4) setI(at(s)); }}>
        {images.map((im, k) => (
          <button key={im.id} type="button" onClick={() => show(k)} aria-label={`Ampliar a foto ${k + 1} de ${n}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.url} alt={im.alt} loading={k < 2 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : undefined} />
          </button>
        ))}
      </div>
      {n > 1 && <span className="num pointer-events-none absolute bottom-3 right-3 rounded-xl bg-[rgba(8,13,20,.72)] px-3 py-1.5 text-sm font-semibold leading-none text-white backdrop-blur-md lg:hidden" aria-hidden="true">{i + 1} de {n}</span>}
      {n > 1 && <button type="button" onClick={() => show(0)} className="absolute bottom-4 right-4 hidden min-h-11 rounded-2xl bg-[rgba(8,13,20,.78)] px-4 text-[0.9375rem] font-semibold text-white backdrop-blur-md lg:block">Ver as {n} fotos</button>}

      <dialog ref={dlg} className="view" aria-label={`Fotos de ${title}`} onClose={() => setOpen(false)} onKeyDown={(e) => { if (e.key === "ArrowRight") jump(i + 1); if (e.key === "ArrowLeft") jump(i - 1); }}>
        {open && (
          <>
            <div ref={view} className="view-r" onScroll={(e) => setI(at(e.currentTarget))}>
              {images.map((im, k) => (
                <div key={im.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt={im.alt} loading={Math.abs(k - i) < 2 ? "eager" : "lazy"} />
                </div>
              ))}
            </div>
            <p className="num absolute left-5 top-[calc(1.25rem+env(safe-area-inset-top))] font-semibold" aria-live="polite">{i + 1} de {n}</p>
            <button type="button" onClick={close} aria-label="Fechar as fotos" className="absolute right-3 top-[calc(.625rem+env(safe-area-inset-top))] flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><XIcon size={22} /></button>
            {n > 1 && <><button type="button" onClick={() => jump(i - 1)} disabled={i === 0} aria-label="Foto anterior" className="absolute left-4 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl bg-white/15 disabled:opacity-30 lg:flex"><ChevronLeftIcon size={26} /></button><button type="button" onClick={() => jump(i + 1)} disabled={i === n - 1} aria-label="Próxima foto" className="absolute right-4 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl bg-white/15 disabled:opacity-30 lg:flex"><ChevronRightIcon size={26} /></button></>}
          </>
        )}
      </dialog>
    </div>
  );
}
