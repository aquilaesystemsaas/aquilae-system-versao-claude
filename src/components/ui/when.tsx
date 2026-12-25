"use client";
import { useEffect, useRef } from "react";
import { dayKey } from "@/lib/crm";

const add = (key: string, n: number) => { const d = new Date(`${key}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dayName = (key: string, long = false) => new Intl.DateTimeFormat("pt-BR", long ? { weekday: "long", day: "2-digit", month: "long", timeZone: "UTC" } : { weekday: "short", day: "2-digit", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`)).replace(".", "").replace(",", "");
export const todayKey = () => dayKey(new Date());
export const labelDay = (key: string) => { const t = todayKey(); return key === t ? "Hoje" : key === add(t, 1) ? "Amanhã" : dayName(key); };
export const addDays = add;

/** Próxima hora cheia; tarde da noite, já sugere amanhã às 10h. */
export function nextSlot(): string {
  const now = new Date();
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(now));
  if (h >= 19) return `${add(todayKey(), 1)}T10:00`;
  return `${todayKey()}T${String(Math.max(h + 1, 8)).padStart(2, "0")}:00`;
}

const TIMES = Array.from({ length: 27 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

/** Dia e hora em dois toques. "Outra data" e "Outra hora" abrem o seletor do próprio aparelho. */
export function When({ value, onChange, busy = [] }: { value: string; onChange: (v: string) => void; busy?: { at: string; title: string }[] }) {
  const [day, time] = value.split("T");
  const days = Array.from({ length: 7 }, (_, i) => add(todayKey(), i));
  const listed = days.includes(day), slot = TIMES.includes(time);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { // mostra a hora escolhida sem a pessoa precisar deslizar
    const r = row.current, b = r?.querySelector<HTMLElement>('[aria-pressed="true"], [data-on]');
    if (r && b) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2 });
  }, [time]);
  const same = busy.filter((b) => b.at.startsWith(day)).sort((a, b) => a.at.localeCompare(b.at));
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-4 gap-1.5 [&>.opt]:!px-1 [&>.opt]:!text-sm" role="group" aria-label="Dia">
        {days.map((d) => <button key={d} type="button" className="opt" aria-pressed={d === day} onClick={() => onChange(`${d}T${time}`)}>{labelDay(d)}</button>)}
        <label className="opt" data-on={!listed ? "" : undefined}>{listed ? "Outro" : dayName(day)}<input type="date" value={day} min={todayKey()} onChange={(e) => e.target.value && onChange(`${e.target.value}T${time}`)} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* o toque já abre */ } }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Escolher outra data" /></label>
      </div>
      <div ref={row} className="roll" role="group" aria-label="Hora">
        {TIMES.map((t) => <button key={t} type="button" className="opt num !px-3" aria-pressed={t === time} onClick={() => onChange(`${day}T${t}`)}>{t}</button>)}
        <label className="opt num" data-on={!slot ? "" : undefined}>{slot ? "Outra hora" : time}<input type="time" value={time} onChange={(e) => e.target.value && onChange(`${day}T${e.target.value}`)} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* o toque já abre */ } }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Escolher outra hora" /></label>
      </div>
      {same.length > 0 && <p className="hint">Nesse dia você já tem {same.slice(0, 3).map((b) => `${b.title} às ${b.at.slice(11, 16)}`).join(", ")}{same.length > 3 ? ` e mais ${same.length - 3}` : ""}.</p>}
    </div>
  );
}
