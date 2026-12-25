"use client";
import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";

const alone = () => CSS.supports("field-sizing", "content");
const oneLine = (s: string) => s.replace(/\s*\n+\s*/g, " ");
const fit = (e: HTMLTextAreaElement) => { e.style.height = "auto"; e.style.height = `${e.scrollHeight + e.offsetHeight - e.clientHeight}px`; };

/** Enter no celular vai para o próximo campo; no computador envia o formulário. Fora de formulário, conclui. */
function enter(e: HTMLTextAreaElement) {
  if (!e.form) return e.blur();
  if (!matchMedia("(pointer: coarse)").matches) return e.form.requestSubmit();
  const all = [...e.form.elements].filter((x): x is HTMLElement => x instanceof HTMLElement && x.matches("input:not([type=hidden]),select,textarea") && x.offsetParent !== null);
  const next = all[all.indexOf(e) + 1];
  if (next) next.focus(); else e.blur();
}

/**
 * Campo de uma frase que cresce quando o texto é maior: nada fica cortado com reticências.
 * Funciona como um campo comum: com `defaultValue` (formulário) ou com `value` e `onText`.
 * Onde o navegador já sabe crescer sozinho (field-sizing), o ajuste por código nem roda.
 */
export function GrowField({ value, onText, className = "", ...p }: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & { value?: string; onText?: (v: string) => void }) {
  const el = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const e = el.current;
    if (!e || alone()) return;
    const f = () => fit(e);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, [value]);
  return (
    <textarea ref={el} rows={1} {...p} value={value} className={`field grow1 ${className}`}
      onChange={(e) => { const t = e.target, v = oneLine(t.value); if (v !== t.value) t.value = v; onText?.(v); if (!alone()) fit(t); }}
      onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); enter(e.currentTarget); } }} />
  );
}
