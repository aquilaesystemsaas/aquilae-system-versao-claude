"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { SearchIcon, XIcon } from "../icons";

/** Busca da lista: filtra enquanto a pessoa escreve, sem botão. */
export function ListSearch({ placeholder, name = "q" }: { placeholder: string; name?: string }) {
  const router = useRouter(), path = usePathname(), sp = useSearchParams();
  const cur = sp.get(name) ?? "";
  const [v, setV] = useState(cur);
  const [busy, start] = useTransition();
  const sent = useRef(cur);
  useEffect(() => { if (cur !== sent.current) { sent.current = cur; setV(cur); } }, [cur]);
  useEffect(() => {
    if (v.trim() === sent.current) return;
    const t = window.setTimeout(() => {
      const n = new URLSearchParams(sp.toString()); n.delete("pagina");
      if (v.trim()) n.set(name, v.trim()); else n.delete(name);
      sent.current = v.trim();
      start(() => router.replace(`${path}${n.size ? `?${n}` : ""}`, { scroll: false }));
    }, 260);
    return () => clearTimeout(t);
  }, [v, sp, path, router, name]);
  return (
    <div role="search"><label className="relative block">
      <span className="sr-only">{placeholder}</span>
      {busy ? <span className="spin absolute left-4 top-1/2 -mt-2 text-muted" /> : <SearchIcon size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />}
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className={`field !pl-11 ${v ? "!pr-11" : ""}`} autoComplete="off" enterKeyHint="search" maxLength={80} />
      {v && <button type="button" className="icb !absolute right-0.5 top-1/2 -translate-y-1/2 text-muted" aria-label="Limpar busca" onClick={() => setV("")}><XIcon size={17} /></button>}
    </label></div>
  );
}
