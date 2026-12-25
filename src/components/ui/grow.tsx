"use client";
import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";

/**
 * Campo de uma frase que cresce quando o texto é maior: nada fica cortado com reticências.
 * Enter conclui em vez de pular linha. Onde o navegador já sabe crescer sozinho (field-sizing), o ajuste por código nem roda.
 */
export function GrowField({ value, onText, className = "", ...p }: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & { value: string; onText: (v: string) => void }) {
  const el = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const e = el.current;
    if (!e || CSS.supports("field-sizing", "content")) return;
    const fit = () => { e.style.height = "auto"; e.style.height = `${e.scrollHeight + e.offsetHeight - e.clientHeight}px`; };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value]);
  return <textarea ref={el} rows={1} {...p} value={value} className={`field grow1 ${className}`} onChange={(e) => onText(e.target.value.replace(/\s*\n+\s*/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />;
}
