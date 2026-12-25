"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { imageUrl } from "@/lib/properties";
import { whatsappDigits } from "@/lib/site-shared";
import { Avatar } from "../avatar";
import { BuildingIcon, ChevronRightIcon, DealIcon, KeyIcon, SearchIcon, WhatsAppIcon, XIcon } from "../icons";
import { Sheet } from "../ui/sheet";
import { items } from "./nav";

type Hit = { kind: "contact" | "lead" | "property" | "deal" | "rental"; id: string; title: string; subtitle: string | null; image: string | null; phone: string | null };
const groups: [Hit["kind"], string, string][] = [["contact", "Contatos", "/app/contatos/"], ["lead", "Leads", "/app/leads/"], ["property", "Imóveis", "/app/imoveis/"], ["deal", "Negociações", "/app/negociacoes/"], ["rental", "Aluguéis", "/app/alugueis/"]];
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Busca única: gente, imóveis, negócios e telas do painel. Começa a mostrar a partir de duas letras. */
export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "fail">("idle");
  const input = useRef<HTMLInputElement>(null);
  const term = q.trim();

  useEffect(() => { if (open) { const t = window.setTimeout(() => input.current?.focus(), 60); return () => clearTimeout(t); } setQ(""); setHits(null); setState("idle"); }, [open]);
  useEffect(() => {
    if (term.length < 2) { setHits(null); setState("idle"); return; }
    const c = new AbortController();
    const t = window.setTimeout(async () => {
      setState("busy");
      const { data, error } = await createClient().rpc("search_workspace", { q: term }).abortSignal(c.signal);
      if (c.signal.aborted) return;
      if (error) { setState("fail"); return; }
      setHits((data ?? []) as Hit[]); setState("idle");
    }, 160);
    return () => { clearTimeout(t); c.abort(); };
  }, [term]);

  const pages = useMemo(() => {
    const p = plain(term);
    return Object.values(items).filter((i) => (p.length < 2 ? ["/app/contatos", "/app/negociacoes", "/app/alugueis", "/app/site"].includes(i.href) : plain(`${i.label} ${"words" in i ? i.words : ""}`).includes(p)));
  }, [term]);

  return (
    <Sheet open={open} onClose={onClose} label="Buscar">
      <div className="lg:pt-4" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>
        <div className="sticky top-0 z-10 -mx-1 bg-[color:var(--c-bg)] px-1 pb-3">
          <label className="relative block">
            <span className="sr-only">Buscar cliente, imóvel ou negócio</span>
            <SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-12 !pr-12" placeholder="Nome, telefone, imóvel ou código" enterKeyHint="search" autoComplete="off" maxLength={80} />
            {q && <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} className="icb absolute right-0.5 top-1/2 -translate-y-1/2 text-muted" aria-label="Limpar"><XIcon size={18} /></button>}
          </label>
        </div>
        <div className="min-h-[46dvh] lg:min-h-[22rem]" aria-live="polite" aria-busy={state === "busy"}>
          {state === "fail" && <p className="py-3 bad">Não foi possível buscar agora. Confira a internet e tente de novo.</p>}
          {hits && groups.map(([kind, title, base]) => {
            const list = hits.filter((h) => h.kind === kind);
            if (!list.length) return null;
            return (
              <section key={kind}>
                <h2 className="grp !pt-3">{title}</h2>
                <ul className="rows">
                  {list.map((h) => {
                    const wa = whatsappDigits(h.phone);
                    return (
                      <li key={h.id} className="row">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {h.image ? <img src={imageUrl(h.image)} alt="" className="thumb" /> : kind === "contact" || kind === "lead" ? <Avatar name={h.title} size={52} /> : <span className="thumb flex items-center justify-center text-muted">{kind === "property" ? <BuildingIcon size={22} /> : kind === "deal" ? <DealIcon size={22} /> : <KeyIcon size={22} />}</span>}
                        <div className="min-w-0"><h3><Link href={base + h.id} className="hit">{h.title}</Link></h3>{h.subtitle && <p>{h.subtitle}</p>}</div>
                        {wa ? <a className="wa up" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${h.title} no WhatsApp`}><WhatsAppIcon size={20} /></a> : <ChevronRightIcon size={18} className="go" />}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          {hits && hits.length === 0 && pages.length === 0 && state === "idle" && <p className="py-6 text-tx2">Nada encontrado para “{term}”. Tente só o primeiro nome ou parte do telefone.</p>}
          {pages.length > 0 && (
            <section>
              <h2 className="grp !pt-3">{term.length < 2 ? "Ir para" : "Telas"}</h2>
              <ul className="rows">
                {pages.map((p) => <li key={p.href} className="row !py-1.5"><span className="flex h-11 w-[3.25rem] items-center justify-center text-tx2"><p.Icon size={22} /></span><h3><Link href={p.href} className="hit">{p.label}</Link></h3><ChevronRightIcon size={18} className="go" /></li>)}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Sheet>
  );
}
