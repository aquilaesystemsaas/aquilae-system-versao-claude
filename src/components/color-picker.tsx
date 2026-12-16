"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HEX, contrast, hexToRgb, hsvToRgb, rgbToHex, rgbToHsv, textOn } from "@/lib/color";

const QUICK = ["#0C0D0E", "#B58B43", "#0B3D91", "#14532D", "#7F1D1D", "#4C1D95", "#0F766E", "#C2410C", "#BE185D", "#1F2937", "#F5A524", "#2DD4BF"];

type Eye = { open: () => Promise<{ sRGBHex: string }> };

/** Botão com a cor atual; abre uma tela com espectro, matiz, código hexadecimal, conta-gotas e pré-visualização. */
export function ColorPicker({ label, value, onChange, previewRole }: { label: string; value: string; onChange: (hex: string) => void; previewRole: "primary" | "accent" }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const uid = useId();
  const [hsv, setHsv] = useState<[number, number, number]>(() => rgbToHsv(...hexToRgb(value)));
  const [hexText, setHexText] = useState(value);
  const draft = rgbToHex(...hsvToRgb(...hsv));
  const [h, s, v] = hsv;

  useEffect(() => { setHexText(draft); }, [draft]);

  function openDialog() {
    const next = rgbToHsv(...hexToRgb(HEX.test(value) ? value : "#0C0D0E"));
    setHsv(next);
    dlg.current?.showModal();
  }
  function pickAt(e: React.PointerEvent) {
    const r = area.current!.getBoundingClientRect();
    const ns = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const nv = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setHsv([h, ns, nv]);
  }
  function key(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 0.1 : 0.02;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    setHsv([h, Math.min(1, Math.max(0, s + d[0])), Math.min(1, Math.max(0, v + d[1]))]);
  }
  function setHex(t: string) {
    setHexText(t);
    const n = t.startsWith("#") ? t : `#${t}`;
    if (HEX.test(n)) setHsv(rgbToHsv(...hexToRgb(n)));
  }
  async function eyedrop() {
    const E = (window as unknown as { EyeDropper?: new () => Eye }).EyeDropper;
    if (!E) return;
    try { const r = await new E().open(); setHsv(rgbToHsv(...hexToRgb(r.sRGBHex))); } catch { /* cancelado */ }
  }
  const canEye = typeof window !== "undefined" && "EyeDropper" in window;
  const fg = textOn(draft);
  const ratio = contrast(draft, fg);

  return (
    <div>
      <button type="button" onClick={openDialog} aria-haspopup="dialog" className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition-colors hover:border-gold">
        <span className="h-10 w-10 shrink-0 rounded-lg ring-1 ring-black/15" style={{ background: value }} aria-hidden="true" />
        <span className="min-w-0"><span className="block text-sm font-medium">{label}</span><span className="block text-sm text-muted">{value.toUpperCase()} · Alterar cor</span></span>
      </button>

      <dialog ref={dlg} aria-labelledby={`${uid}-t`} className="m-auto w-[min(94vw,30rem)] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/60">
        <div className="space-y-5 p-6">
          <h3 id={`${uid}-t`} className="font-display text-2xl">{label}</h3>

          <div
            ref={area} role="application" tabIndex={0} onKeyDown={key}
            aria-label="Espectro de cores. Use as setas do teclado para mudar saturação e brilho."
            onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); pickAt(e); }}
            onPointerMove={(e) => { if (e.buttons) pickAt(e); }}
            className="relative h-48 w-full cursor-crosshair touch-none rounded-xl"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${h} 100% 50%))` }}
          >
            <span className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,.5)]" style={{ left: `${s * 100}%`, bottom: `${v * 100}%`, background: draft }} />
          </div>

          <div>
            <label htmlFor={`${uid}-h`} className="mb-1 block text-sm font-medium">Tom</label>
            <input id={`${uid}-h`} type="range" min={0} max={359} value={Math.round(h)} onChange={(e) => setHsv([Number(e.target.value), s, v])}
              className="hue-range w-full cursor-pointer"
              style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }} />
          </div>

          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor={`${uid}-x`} className="mb-1 block text-sm font-medium">Código da cor</label>
              <input id={`${uid}-x`} value={hexText} onChange={(e) => setHex(e.target.value.trim())} maxLength={7} spellCheck={false} className="field font-mono uppercase" />
            </div>
            {canEye && <button type="button" onClick={eyedrop} className="btn btn-ghost-dark !py-3">Conta-gotas</button>}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Sugestões</p>
            <div className="flex flex-wrap gap-2">
              {QUICK.map((c) => (
                <button key={c} type="button" onClick={() => setHsv(rgbToHsv(...hexToRgb(c)))} aria-label={`Usar ${c}`} className="h-9 w-9 rounded-full ring-1 ring-black/20 transition-transform hover:scale-110" style={{ background: c }} />
              ))}
            </div>
          </div>

          <div className="rounded-xl p-4" style={{ background: draft, color: fg }}>
            <p className="font-semibold">{previewRole === "primary" ? "Assim ficam o topo e o rodapé do site" : "Assim ficam os botões do site"}</p>
            <p className="text-sm opacity-90">O texto muda sozinho para branco ou preto, o que ficar mais legível.</p>
          </div>
          <p className={`text-sm ${ratio >= 4.5 ? "text-emerald-800" : "text-amber-800"}`} aria-live="polite">
            {ratio >= 4.5 ? `Legibilidade ótima (contraste ${ratio.toFixed(1)}:1).` : `Contraste ${ratio.toFixed(1)}:1. Funciona, mas um tom mais claro ou mais escuro fica mais legível.`}
          </p>

          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-ghost-dark" onClick={() => dlg.current?.close()}>Cancelar</button>
            <button type="button" className="btn btn-dark" onClick={() => { onChange(draft); dlg.current?.close(); }}>Usar esta cor</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
