"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { act } from "@/lib/act";
import { shortStage } from "@/lib/crm";
import { Avatar } from "../avatar";
import { BuildingIcon, ChevronRightIcon, WhatsAppIcon } from "../icons";
import { toast } from "../ui/feedback";
import { Sheet } from "../ui/sheet";
import { CallButton, Nudge, useCalled } from "./call-lead";

export type Stage = { id: string; name: string; color: string | null; kind: "open" | "won" | "lost" };
export type Card = { id: string; title: string; stageId: string; image: string | null; person: boolean; line: string; bad?: string | null; value?: string | null; wa: string | null };
export type MoveFn = (id: string, stageId: string, lostReason?: string) => Promise<{ ok: boolean; error?: string }>;

/** Folha com os motivos: um toque escolhe e já confirma. */
export function LossSheet({ open, title, reasons, onClose, onPick }: { open: boolean; title: string; reasons: string[]; onClose: () => void; onPick: (r: string) => void }) {
  return (
    <Sheet open={open} onClose={onClose} label={title}>
      <h2 className="pt-1 text-[1.375rem] font-semibold leading-7 tracking-[-0.026em] lg:pt-4">{title}</h2>
      <p className="mt-1 text-tx2">Ajuda você a ver, nos relatórios, o que mais faz perder negócio.</p>
      <ul className="rows rows-0 mt-3">{reasons.map((r) => <li key={r}><button type="button" className="flex min-h-[3.25rem] w-full items-center justify-between gap-3 text-left font-semibold" onClick={() => onPick(r)}>{r}<ChevronRightIcon size={18} className="text-muted" /></button></li>)}</ul>
    </Sheet>
  );
}

/**
 * Funil de leads e de negociações.
 * Celular: etapas em cima com a quantidade e uma lista só, sem colunas lado a lado.
 * Computador: quadro de arrastar.
 */
export function Funnel({ stages, cards: initial, move, base, noun, lossTitle, reasons, nudge = false }: { stages: Stage[]; cards: Card[]; move: MoveFn; base: string; noun: [string, string]; lossTitle: string; reasons: string[]; nudge?: boolean }) {
  const [cards, setCards] = useState(initial);
  const [over, setOver] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [loss, setLoss] = useState<{ id: string; stageId: string } | null>(null);
  const [moving, setMoving] = useState(false);
  const [at, setAt] = useState<string>("");
  const [called, setCalled] = useCalled();
  const refs = useRef(new Map<string, HTMLElement>());
  const bar = useRef<HTMLDivElement>(null);
  const jump = useRef(0);
  useEffect(() => setCards(initial), [initial]);

  const byStage = useMemo(() => new Map(stages.map((s) => [s.id, cards.filter((c) => c.stageId === s.id)])), [stages, cards]);
  const open = stages.filter((s) => s.kind === "open"), first = open[0], second = open[1];
  const total = open.reduce((n, s) => n + (byStage.get(s.id)?.length ?? 0), 0);
  const filled = stages.filter((s) => (byStage.get(s.id)?.length ?? 0) > 0);
  const active = at || filled[0]?.id || stages[0]?.id;

  const apply = async (id: string, stageId: string, reason?: string, quiet = false) => {
    const c = cards.find((x) => x.id === id), st = stages.find((s) => s.id === stageId);
    if (!c || !st || c.stageId === stageId) return;
    const from = c.stageId;
    setCards((l) => l.map((x) => (x.id === id ? { ...x, stageId } : x)));
    const r = await act(move(id, stageId, reason));
    if (!r.ok) { setCards((l) => l.map((x) => (x.id === id ? { ...x, stageId: from } : x))); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    if (!quiet) toast(`${c.title} está em ${shortStage(st.name)}`, { action: "Desfazer", onAction: () => { const k = stages.find((s) => s.id === from)?.kind; if (k === "lost") return; setCards((l) => l.map((x) => (x.id === id ? { ...x, stageId: from } : x))); void act(move(id, from)).then((u) => { if (u.ok) return; setCards((l) => l.map((x) => (x.id === id ? { ...x, stageId } : x))); toast(u.error ?? "Não deu certo. Tente de novo.", { bad: true }); }); } });
  };
  const request = (id: string, stageId: string) => { if (stages.find((s) => s.id === stageId)?.kind === "lost") { setLoss({ id, stageId }); return; } void apply(id, stageId); };

  // a etapa de cima acompanha a rolagem
  useEffect(() => {
    const on = () => {
      if (Date.now() < jump.current) return;
      let cur = "";
      for (const s of filled) { const e = refs.current.get(s.id); if (e && e.getBoundingClientRect().top < 190) cur = s.id; }
      setAt(cur);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [filled]);
  // a beirada só esmaece quando há mais etapas para deslizar
  useEffect(() => {
    const b = bar.current;
    if (!b) return;
    const f = () => { b.removeAttribute("data-more"); b.toggleAttribute("data-more", b.scrollWidth > b.clientWidth + 1); };
    f();
    void document.fonts?.ready.then(f);
    const o = new ResizeObserver(f);
    o.observe(b, { box: "border-box" });
    return () => o.disconnect();
  }, [filled.length]);
  useEffect(() => { const b = bar.current, e = b?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (b && e) b.scrollTo({ left: e.offsetLeft - b.clientWidth / 2 + e.clientWidth / 2, behavior: "smooth" }); }, [active]);
  const goTo = (id: string) => { jump.current = Date.now() + 700; setAt(id); const e = refs.current.get(id); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" }); };

  const face = (c: Card, cls = "") => c.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={c.image} alt="" loading="lazy" className={`thumb ${cls}`} /> : c.person ? <Avatar name={c.title} size={cls ? 40 : 52} /> : <span className={`thumb flex items-center justify-center text-muted ${cls}`}><BuildingIcon size={cls ? 18 : 22} /></span>;
  const line = (c: Card) => <>{c.bad && <span className="bad">{c.bad}{c.line ? ": " : ""}</span>}{c.line}</>;
  const mover = (c: Card, cls: string) => (
    <select aria-label={`Mover ${c.title} de etapa`} value={c.stageId} onChange={(e) => request(c.id, e.target.value)} className={cls}>{stages.map((s) => <option key={s.id} value={s.id}>{shortStage(s.name)}</option>)}</select>
  );

  return (
    <>
      {/* celular */}
      <div className="lg:hidden">
        <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 stick-b -mx-5 px-5 pt-1">
          {filled.length > 1 && <div ref={bar} className="roll steps" role="group" aria-label="Etapas">
            {filled.map((s) => <button key={s.id} type="button" aria-pressed={s.id === active} onClick={() => goTo(s.id)}><b>{byStage.get(s.id)?.length ?? 0}</b>{shortStage(s.name)}</button>)}
          </div>}
        </div>
        <div className="flex items-center justify-between pt-3 text-sm text-tx2"><span>{total} em aberto</span>{cards.length > 0 && <button type="button" className="mini !min-h-9 text-tx" aria-pressed={moving} onClick={() => setMoving((v) => !v)}>{moving ? "Pronto" : "Mover"}</button>}</div>
        {filled.map((s) => {
          const list = byStage.get(s.id) ?? [], shut = s.kind !== "open";
          const rows = (
            <ul className="rows">
              {list.slice(0, shut ? 30 : 200).map((c, i) => (
                <li key={c.id}>
                  <div className="row">
                    {face(c)}
                    <div className="min-w-0"><h3 className="truncate"><Link href={`${base}/${c.id}`} className="hit">{c.title}</Link></h3>{c.value && <p className="!font-semibold !text-tx num">{c.value}</p>}<p className="truncate">{line(c)}</p></div>
                    {moving ? mover(c, "field up !min-h-11 !w-[7.75rem] !py-1 !pl-3 !pr-8 !text-sm font-semibold [background-position:right_.5rem_center]") : c.wa ? <CallButton href={c.wa} name={c.title} big={nudge && s.id === first?.id && i === 0} onCall={nudge && s.id === first?.id && second ? () => setCalled(c.id) : undefined} /> : <ChevronRightIcon size={18} className="go" />}
                  </div>
                  {nudge && called === c.id && s.id === first?.id && second && <Nudge id={c.id} name={c.title} stage={{ id: second.id, name: shortStage(second.name) }} onEnd={() => setCalled(null)} />}
                </li>
              ))}
            </ul>
          );
          return (
            <section key={s.id} ref={(e) => { if (e) refs.current.set(s.id, e); else refs.current.delete(s.id); }} aria-label={`${s.name}, ${list.length}`}>
              {shut ? <details open={filled.every((x) => x.kind !== "open")}><summary className="grp cursor-pointer list-none items-center pb-1 [&::-webkit-details-marker]:hidden"><span>{shortStage(s.name)}</span><span className="text-muted">{list.length}</span><ChevronRightIcon size={16} className="ml-auto self-center text-muted" /></summary>{rows}</details>
                : <><h2 className="grp">{shortStage(s.name)}</h2>{rows}</>}
            </section>
          );
        })}
      </div>

      {/* computador */}
      <div className="board hidden lg:grid" role="group" aria-label={`Quadro de ${noun[1]}`}>
        {stages.map((s) => {
          const list = byStage.get(s.id) ?? [];
          return (
            <section key={s.id} className="col" aria-label={`${s.name}, ${list.length} ${list.length === 1 ? noun[0] : noun[1]}`} data-over={over === s.id ? "" : undefined}
              onDragOver={(e) => { e.preventDefault(); setOver(s.id); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={(e) => { e.preventDefault(); setOver(null); setDrag(null); const id = e.dataTransfer.getData("text/plain"); if (id) request(id, s.id); }}>
              <h2 className="col-h"><i className="h-2 w-2 rounded-full" style={{ background: s.color ?? "var(--c-muted)" }} />{shortStage(s.name)}<b>{list.length}</b></h2>
              {list.slice(0, s.kind === "open" ? 100 : 15).map((c) => (
                <article key={c.id} className="kc" draggable data-drag={drag === c.id ? "" : undefined} onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.id); e.dataTransfer.effectAllowed = "move"; setDrag(c.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}>
                  <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2.5">
                    {face(c, "!h-10 !w-10 !rounded-xl")}
                    <h3 className="min-w-0 text-[0.9375rem] leading-5"><Link href={`${base}/${c.id}`} className="hit line-clamp-2">{c.title}</Link></h3>
                    {c.wa && <a href={c.wa} target="_blank" rel="noopener noreferrer" className="wa up !h-9 !w-9 !rounded-xl" aria-label={`Chamar ${c.title} no WhatsApp`} onClick={() => { if (nudge && s.id === first?.id && second) window.setTimeout(() => setCalled(c.id), 500); }}><WhatsAppIcon size={17} /></a>}
                  </div>
                  {c.value && <p className="mt-2 text-sm font-semibold num">{c.value}</p>}
                  {(c.line || c.bad) && <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-[1.125rem] text-tx2">{line(c)}</p>}
                  {nudge && called === c.id && s.id === first?.id && second && <div className="mt-2.5 [&_.nudge]:!mb-0 [&_.nudge]:flex-wrap [&_.nudge>span]:basis-full"><Nudge id={c.id} name={c.title} stage={{ id: second.id, name: shortStage(second.name) }} onEnd={() => setCalled(null)} /></div>}
                  <span className="kc-m">Mover{mover(c, "")}</span>
                </article>
              ))}
              {list.length === 0 && <p className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-hair2 p-4 text-center text-[0.8125rem] text-muted">Arraste para cá</p>}
              {list.length > (s.kind === "open" ? 100 : 15) && <p className="hint px-2 pt-2">Mostrando os mais recentes.</p>}
            </section>
          );
        })}
      </div>
      <LossSheet open={loss !== null} title={lossTitle} reasons={reasons} onClose={() => setLoss(null)} onPick={(r) => { const l = loss; setLoss(null); if (l) void apply(l.id, l.stageId, r); }} />
    </>
  );
}
