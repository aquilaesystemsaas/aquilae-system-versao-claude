"use client";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import { fmtTime } from "@/lib/crm";
import { Outcome, type Past } from "../crm/outcome";
import { CheckIcon } from "../icons";
import { Sheet } from "../ui/sheet";

export type DayItem = Past & { starts: string; ends: string | null; status: "scheduled" | "done" | "no_show"; name: string; sub: string; image: string | null; href: string };

const MIN = 60000;
/** Relógio da tela: anda sozinho para a linha do "agora" e a contagem ficarem certas. */
function useNow(first: string) {
  const [now, setNow] = useState(() => new Date(first).getTime());
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") setNow(Date.now()); };
    tick(); const t = window.setInterval(tick, 30_000); document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); };
  }, []);
  return now;
}

/** "em 2 h 52", "agora", "amanhã às 11:00" */
export function Countdown({ at, now: first, far }: { at: string; now: string; far: string }) {
  const m = Math.round((new Date(at).getTime() - useNow(first)) / MIN);
  if (m > 12 * 60) return <>{far}</>;
  if (m <= 0) return <>agora</>;
  const h = Math.floor(m / 60);
  return <>em {h ? `${h} h${m % 60 ? ` ${m % 60}` : ""}` : `${m} min`}</>;
}

function Mark({ a, onAsk }: { a: DayItem; onAsk: (a: DayItem) => void }) {
  if (a.status === "done") return <CheckIcon size={18} strokeWidth={2.2} className="text-good" aria-label="Feito" />;
  if (a.status === "no_show") return <span className="hint">não aconteceu</span>;
  return <button type="button" className="mini up" onClick={() => onAsk(a)}>Como foi?</button>;
}

/** O dia em linha do tempo: o que passou fica apagado, a linha dourada é o agora. */
export function DayLine({ items, now: first }: { items: DayItem[]; now: string }) {
  const now = useNow(first);
  const [open, setOpen] = useState<DayItem | null>(null);
  const at = items.findIndex((a) => new Date(a.starts).getTime() > now);
  const cut = at === -1 ? items.length : at;
  const line = <div className="now" aria-label={`Agora, ${fmtTime(new Date(now))}`} suppressHydrationWarning><span suppressHydrationWarning>{fmtTime(new Date(now))}</span><i /></div>;
  return (
    <>
      <div className="tl">
        {items.map((a, i) => {
          const past = i < cut;
          return (
            <Fragment key={a.id}>
              {i === cut && line}
              <div className={`tl-r ${past ? "tl-done" : ""} ${i === cut ? "tl-next" : ""}`}>
                <span className="t">{fmtTime(a.starts)}</span>
                <div className="min-w-0"><h3 className={past ? "truncate" : ""}><Link href={a.href} className="hit">{past ? a.title : a.name}</Link></h3>{!past && <p>{a.sub}</p>}</div>
                {past ? <Mark a={a} onAsk={setOpen} /> : a.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={a.image} alt="" className="thumb" /> : null}
              </div>
            </Fragment>
          );
        })}
        {cut === items.length && line}
      </div>
      <Sheet open={open !== null} onClose={() => setOpen(null)} label="Como foi?">{open && <div className="pt-2 lg:pt-4"><Outcome a={open} plain onDone={() => setOpen(null)} /></div>}</Sheet>
    </>
  );
}

/** No computador, o mesmo dia deitado numa régua de horas. */
export function DayRuler({ items, now: first }: { items: DayItem[]; now: string }) {
  const now = useNow(first);
  const [open, setOpen] = useState<DayItem | null>(null);
  const hour = (v: string | number) => { const [h, m] = fmtTime(new Date(v)).split(":").map(Number); return h + m / 60; };
  const { from, to, lanes } = useMemo(() => {
    const hs = items.map((a) => hour(a.starts));
    const wide = items.map((a) => (new Date(a.starts).getTime() <= now ? 3 : a.image ? 2.4 : 1.9));
    const from = Math.floor(Math.min(8, ...hs)), to = Math.min(24, Math.ceil(Math.max(19, ...hs.map((h, i) => h + wide[i]))));
    const ends: number[] = [];
    const lanes = items.map((a, i) => { const h = hour(a.starts), w = wide[i]; let l = ends.findIndex((e) => e <= h); if (l < 0) l = ends.length; ends[l] = h + w; return l; });
    return { from, to, lanes };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a largura só muda quando um compromisso passa
  }, [items, items.filter((a) => new Date(a.starts).getTime() <= now).length]);
  const x = (h: number) => `${((h - from) / (to - from)) * 100}%`;
  const n = hour(now), rows = Math.max(1, ...lanes.map((l) => l + 1));
  return (
    <>
      <div className="relative mx-1 mt-2" style={{ height: `${2.25 + rows * 4.125 + 1.25}rem` }}>
        {Array.from({ length: to - from + 1 }, (_, i) => <i key={i} className="absolute inset-y-0 w-px bg-hair not-italic" style={{ left: x(from + i) }}>{i < to - from && <span className="absolute -bottom-0.5 left-[7px] text-[0.8125rem] leading-4 text-muted">{from + i}h</span>}</i>)}
        {n >= from && n <= to && <div className="absolute bottom-[1.125rem] top-0 z-[2] w-0.5 rounded bg-[color:var(--c-goldline)]" style={{ left: x(n) }} suppressHydrationWarning><b className="absolute -top-0.5 left-[9px] bg-card pr-1 text-[0.8125rem] font-bold leading-4" suppressHydrationWarning>{fmtTime(new Date(now))}</b><span className="absolute -left-1 top-px h-2.5 w-2.5 rounded-full bg-[color:var(--c-goldline)]" /></div>}
        {items.map((a, i) => {
          const past = new Date(a.starts).getTime() <= now;
          return (
            <div key={a.id} className={`absolute z-[3] flex h-[3.625rem] items-center gap-[0.6875rem] border-l-2 bg-card pl-[0.6875rem] pr-3 text-sm leading-[1.1875rem] ${past ? "border-hair2" : "border-strong"}`} style={{ left: x(hour(a.starts)), top: `${1.875 + lanes[i] * 4.125}rem` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {!past && a.image && <img src={a.image} alt="" className="thumb h-[3.375rem] w-[3.375rem] !rounded-xl" />}
              <Link href={a.href} className="block max-w-[10.5rem]"><strong className={`block truncate font-semibold ${past ? "!font-medium text-muted" : ""}`}>{a.name}</strong><span className="block truncate text-tx2">{fmtTime(a.starts)}, {a.sub.charAt(0).toLowerCase() + a.sub.slice(1)}</span></Link>
              {past && <Mark a={a} onAsk={setOpen} />}
            </div>
          );
        })}
      </div>
      <Sheet open={open !== null} onClose={() => setOpen(null)} label="Como foi?">{open && <div className="pt-2 lg:pt-4"><Outcome a={open} plain onDone={() => setOpen(null)} /></div>}</Sheet>
    </>
  );
}
