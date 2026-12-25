"use client";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

/**
 * Folha: sobe de baixo no celular e abre no centro no computador.
 * Fecha tocando fora, com Esc, com o voltar do Android ou puxando a alça para baixo.
 */
export function Sheet({ open, onClose, label, children, wide = false }: { open: boolean; onClose: () => void; label: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<number | null>(null);

  const hide = useCallback(() => {
    const d = ref.current;
    if (!d?.open || d.dataset.closing !== undefined) return;
    d.dataset.closing = "";
    const end = () => { delete d.dataset.closing; d.style.translate = ""; d.close(); };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) end(); else { const t = window.setTimeout(end, 260); d.addEventListener("animationend", (e) => { if (e.target === d) { window.clearTimeout(t); end(); } }, { once: true }); }
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open) hide();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open, hide]);

  const move = (y: number) => { if (drag.current === null || !ref.current) return; ref.current.style.translate = `0 ${Math.max(0, y - drag.current)}px`; };
  const drop = (y: number) => {
    const d = ref.current, s = drag.current;
    drag.current = null;
    if (!d || s === null) return;
    if (y - s > 90) { onClose(); return; }
    d.style.transition = "translate .2s ease"; d.style.translate = ""; window.setTimeout(() => { d.style.transition = ""; }, 220);
  };

  return (
    <dialog ref={ref} aria-label={label} className="sheet" style={wide ? { maxWidth: "46rem" } : undefined}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={() => { document.documentElement.style.overflow = ""; if (open) onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-grip" onPointerDown={(e) => { if (e.pointerType === "mouse") return; drag.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => move(e.clientY)} onPointerUp={(e) => drop(e.clientY)} onPointerCancel={(e) => drop(e.clientY)} aria-hidden="true" />
      <div className="sheet-body">{open || ref.current?.open ? children : null}</div>
    </dialog>
  );
}
