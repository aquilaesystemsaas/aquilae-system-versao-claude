"use client";
import { useEffect, useRef, useState } from "react";
import { Sheet } from "./sheet";

/* ===== Aviso rápido ("Salvo", com Desfazer) ===== */
type ToastIn = { text: string; bad?: boolean; action?: string; onAction?: () => void; ms?: number };
type ToastItem = ToastIn & { id: number };
const TOAST = "aq-toast";

export function toast(text: string, o: Omit<ToastIn, "text"> = {}) {
  window.dispatchEvent(new CustomEvent<ToastIn>(TOAST, { detail: { text, ...o } }));
}

/**
 * Faz agora na tela e só depois no banco, dando tempo de desfazer.
 * Se a pessoa toca em Desfazer, nada é gravado.
 */
export function undoable({ text, run, undo, ms = 5000 }: { text: string; run: () => Promise<{ ok: boolean; error?: string }>; undo: () => void; ms?: number }) {
  let off = false;
  const t = window.setTimeout(async () => {
    if (off) return;
    const r = await run().catch(() => ({ ok: false, error: "Sem conexão. Tente de novo." }));
    if (!r.ok) { undo(); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); }
  }, ms);
  toast(text, { action: "Desfazer", ms, onAction: () => { off = true; window.clearTimeout(t); undo(); } });
}

export function Toaster() {
  const [list, setList] = useState<ToastItem[]>([]);
  const [leaving, setLeaving] = useState<number[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const n = useRef(0);

  const drop = (id: number) => { setLeaving((l) => [...l, id]); window.setTimeout(() => { setList((x) => x.filter((i) => i.id !== id)); setLeaving((l) => l.filter((i) => i !== id)); }, 180); };

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<ToastIn>).detail;
      const id = ++n.current;
      setList((x) => [...x.slice(-1), { ...d, id }]);
      window.setTimeout(() => drop(id), d.ms ?? (d.action ? 5000 : 2600));
    };
    window.addEventListener(TOAST, on);
    return () => window.removeEventListener(TOAST, on);
  }, []);

  // fica acima até de uma folha aberta
  useEffect(() => {
    const b = box.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!b?.showPopover) return;
    try { b.hidePopover?.(); } catch { /* já estava fechado */ }
    if (list.length) try { b.showPopover(); } catch { /* sem suporte: continua visível pela posição fixa */ }
  }, [list.length]);

  return (
    <div ref={box} popover="manual" className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast ${t.bad ? "toast-bad" : ""}`} data-leaving={leaving.includes(t.id) ? "" : undefined}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {t.bad ? <path d="M12 7v6M12 16.8h.01" /> : <path className="toast-draw" d="m5 12.5 4.500 4.500L19 7.500" />}
          </svg>
          <span>{t.text}</span>
          {t.action && <button type="button" onClick={() => { t.onAction?.(); drop(t.id); }}>{t.action}</button>}
        </div>
      ))}
    </div>
  );
}

/* ===== Confirmação para o que não tem volta ===== */
type AskIn = { title: string; text?: string; yes: string; no?: string; danger?: boolean };
type AskMsg = AskIn & { done: (v: boolean) => void };
const ASK = "aq-ask";

export function ask(o: AskIn): Promise<boolean> {
  return new Promise((done) => window.dispatchEvent(new CustomEvent<AskMsg>(ASK, { detail: { ...o, done } })));
}

export function AskHost() {
  const [m, setM] = useState<AskMsg | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { setM((e as CustomEvent<AskMsg>).detail); setOpen(true); };
    window.addEventListener(ASK, on);
    return () => window.removeEventListener(ASK, on);
  }, []);
  const end = (v: boolean) => { setOpen(false); m?.done(v); setM((x) => (x ? { ...x, done: () => {} } : x)); };
  return (
    <Sheet open={open} onClose={() => end(false)} label={m?.title ?? "Confirmar"}>
      {m && (
        <div className="pt-2 lg:pt-4">
          <h2 className="text-[1.375rem] font-semibold leading-7 tracking-[-0.026em]">{m.title}</h2>
          {m.text && <p className="mt-2 text-tx2">{m.text}</p>}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button type="button" className="btn btn-line sm:order-1" onClick={() => end(false)}>{m.no ?? "Voltar"}</button>
            <button type="button" className={`btn order-first sm:order-2 ${m.danger ? "btn-danger" : "btn-gold"}`} onClick={() => end(true)}>{m.yes}</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
