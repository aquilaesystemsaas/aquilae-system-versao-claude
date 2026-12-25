"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { deleteAppointment, deleteTask, setAppointmentStatus, setTaskDone } from "@/app/app/crm-actions";
import { act } from "@/lib/act";
import { appointmentTypes, dayKey, fmtTime, isoToLocalInput, taskPriorities, type AppointmentStatus, type AppointmentType, type TaskPriority } from "@/lib/crm";
import { Avatar } from "../avatar";
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, OpenIcon, PlusIcon, RouteIcon, TrashIcon, UserIcon, WhatsAppIcon } from "../icons";
import { openCreate, type CreateSeed } from "../shell/bus";
import { ask, toast, undoable } from "../ui/feedback";
import { Sheet } from "../ui/sheet";
import { addDays, labelDay } from "../ui/when";
import { Outcome, Reschedule, type Past } from "./outcome";

export type App = { id: string; title: string; type: string; starts: string; ends: string | null; status: AppointmentStatus; location: string | null; notes: string | null; person: string | null; contactId: string | null; leadId: string | null; wa: string | null; place: string | null; property: { id: string; title: string; hood: string | null; image: string | null } | null };
export type Task = { id: string; title: string; description: string | null; due: string | null; priority: TaskPriority; done: boolean; person: string | null; href: string | null; property: { id: string; title: string } | null };

const wd = (k: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { ...o, timeZone: "UTC" }).format(new Date(`${k}T12:00:00Z`)).replace(".", "");
const monday = (k: string) => addDays(k, -((new Date(`${k}T12:00:00Z`).getUTCDay() + 6) % 7));
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const longDay = (k: string, today: string) => (k === today ? "Hoje" : k === addDays(today, 1) ? "Amanhã" : k === addDays(today, -1) ? "Ontem" : cap(wd(k, { weekday: "long", day: "numeric", month: "long" })));
const typeName = (t: string) => (t === "visit" ? "Visita" : appointmentTypes[t as AppointmentType] ?? "Compromisso");
const fileOf = (a: App) => (a.contactId ? `/app/contatos/${a.contactId}` : a.leadId ? `/app/leads/${a.leadId}` : null);
const isUrl = (v: string | null) => /^https?:\/\//i.test(v ?? "");
const toPast = (a: App, today: string): Past => { const k = dayKey(a.starts); return { id: a.id, title: a.title, type: a.type, when: `${longDay(k, today)} às ${fmtTime(a.starts)}`, person: a.person, leadId: a.leadId, contactId: a.contactId }; };
const Tick = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>;

/** O que dá para fazer com um compromisso ou tarefa, igual em todas as telas: muda na hora e oferece Desfazer. */
function useActions(apps: App[], tasks: Task[]) {
  const [open, setOpen] = useState<App | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [moved, setMoved] = useState<Record<string, AppointmentStatus>>({});
  const [gone, setGone] = useState<string[]>([]);
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  useEffect(() => { setMoved({}); setTicked({}); }, [apps, tasks]);
  const list = useMemo(() => apps.filter((a) => !gone.includes(a.id)).map((a) => (moved[a.id] ? { ...a, status: moved[a.id] } : a)), [apps, moved, gone]);
  const hide = (id: string) => setGone((g) => [...g, id]);
  const back = (id: string) => setGone((g) => g.filter((x) => x !== id));

  const status = async (a: App, s: AppointmentStatus, text: string) => {
    const old = a.status;
    setOpen(null); setMoved((m) => ({ ...m, [a.id]: s }));
    const r = await act(setAppointmentStatus(a.id, s));
    if (!r.ok) { setMoved((m) => ({ ...m, [a.id]: old })); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    toast(text, { action: "Desfazer", onAction: async () => { setMoved((m) => ({ ...m, [a.id]: old })); const u = await act(setAppointmentStatus(a.id, old)); if (!u.ok) { setMoved((m) => ({ ...m, [a.id]: s })); toast(u.error ?? "Não deu certo. Tente de novo.", { bad: true }); } } });
  };
  const removeApp = (a: App) => { setOpen(null); hide(a.id); undoable({ text: "Compromisso excluído", undo: () => back(a.id), run: () => deleteAppointment(a.id) }); };
  const removeTask = (t: Task) => { setTask(null); hide(t.id); undoable({ text: "Tarefa excluída", undo: () => back(t.id), run: () => deleteTask(t.id) }); };
  const toggle = async (t: Task, v: boolean) => {
    setTask(null); setTicked((x) => ({ ...x, [t.id]: v }));
    const r = await act(setTaskDone(t.id, v));
    if (!r.ok) { setTicked((x) => ({ ...x, [t.id]: !v })); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    if (v) toast("Tarefa concluída", { action: "Desfazer", onAction: () => void toggle(t, false) });
  };
  return { open, setOpen, task, setTask, moved, gone, ticked, list, status, removeApp, removeTask, toggle };
}
type Actions = ReturnType<typeof useActions>;

/** As duas folhas de detalhe: compromisso e tarefa. */
function Details({ x, today }: { x: Actions; today: string }) {
  const { task } = x;
  return (
    <>
      <AppSheet a={x.open} today={today} onClose={() => x.setOpen(null)} onStatus={x.status} onRemove={x.removeApp} />
      <Sheet open={task !== null} onClose={() => x.setTask(null)} label="Tarefa">{task && (
        <div className="lg:pt-4">
          <h2 className="text-[1.375rem] font-semibold leading-7 tracking-[-0.026em]">{task.title}</h2>
          <dl className="dl mt-4"><dt>Até</dt><dd>{task.due ? `${longDay(dayKey(task.due), today)}, ${fmtTime(task.due)}` : "Sem data"}</dd><dt>Prioridade</dt><dd>{taskPriorities[task.priority]}</dd>{task.person && <><dt>Pessoa</dt><dd>{task.href ? <Link href={task.href} className="underline underline-offset-4">{task.person}</Link> : task.person}</dd></>}{task.property && <><dt>Imóvel</dt><dd><Link href={`/app/imoveis/${task.property.id}`} className="underline underline-offset-4">{task.property.title}</Link></dd></>}{task.description && <><dt>Detalhes</dt><dd className="font-medium">{task.description}</dd></>}</dl>
          <div className="mt-6 grid grid-cols-[1fr_auto] gap-2.5"><button type="button" className="btn btn-gold" onClick={() => void x.toggle(task, true)}><CheckIcon size={19} strokeWidth={2.2} />Concluir</button><button type="button" className="btn btn-danger" onClick={() => x.removeTask(task)}><TrashIcon size={18} />Excluir</button></div>
        </div>)}
      </Sheet>
    </>
  );
}

function TaskRows({ x, tasks, now, today, person = true }: { x: Actions; tasks: Task[]; now: number; today: string; person?: boolean }) {
  return (
    <ul className="rows rows-0">
      {tasks.map((t) => {
        const off = x.ticked[t.id] ?? t.done, late = Boolean(t.due && !t.done && new Date(t.due).getTime() < now);
        return (
          <li key={t.id} className={`row !grid-cols-[1.75rem_minmax(0,1fr)_auto] transition-opacity ${off ? "opacity-50" : ""}`}>
            <button type="button" className="tick up" aria-pressed={off} aria-label={`${off ? "Reabrir" : "Concluir"}: ${t.title}`} onClick={() => void x.toggle(t, !off)}><Tick /></button>
            <div className="min-w-0"><h3 className={off ? "line-through decoration-1" : ""}><button type="button" className="hit text-left" onClick={() => x.setTask(t)}>{t.title}</button></h3><p>{t.due ? <span className={late ? "bad" : ""}>{dueText(t.due, today, late)}</span> : "Sem data"}{person && t.person ? `, ${t.person}` : ""}</p></div>
            {t.priority === "high" && <span className="text-[0.8125rem] font-semibold text-accent">Alta</span>}
          </li>
        );
      })}
    </ul>
  );
}

/** Visitas e tarefas de uma pessoa, na ficha dela. */
export function PersonAgenda({ apps, tasks, now: iso, seed }: { apps: App[]; tasks: Task[]; now: string; seed: Omit<CreateSeed, "kind"> }) {
  const x = useActions(apps, tasks);
  const now = new Date(iso).getTime(), today = dayKey(iso);
  const ts = tasks.filter((t) => !x.gone.includes(t.id));
  const next = x.list.filter((a) => a.status === "scheduled"), old = x.list.filter((a) => a.status !== "scheduled");
  const row = (a: App) => { const off = a.status !== "scheduled", k = dayKey(a.starts), past = !off && new Date(a.starts).getTime() < now; return (
    <li key={a.id} className="row !grid-cols-[2.75rem_minmax(0,1fr)_auto]">
      <span className="thumb flex !h-11 !w-11 flex-col items-center justify-center text-[0.6875rem] font-semibold leading-3 text-tx2">{wd(k, { month: "short" })}<b className="text-base font-semibold leading-[1.125rem] text-tx num">{Number(k.slice(8))}</b></span>
      <div className="min-w-0"><h3 className={off ? "!font-medium text-tx2" : ""}><button type="button" className="hit text-left" onClick={() => x.setOpen(a)}>{a.title}</button></h3><p>{past ? <span className="bad">Como foi? </span> : null}{k === today ? "Hoje" : k === addDays(today, 1) ? "Amanhã" : cap(wd(k, { weekday: "long" }))}, {fmtTime(a.starts)}{off ? `, ${a.status === "done" ? "aconteceu" : a.status === "canceled" ? "cancelado" : "não aconteceu"}` : ""}</p></div>
      {a.status === "done" ? <CheckIcon size={18} strokeWidth={2.2} className="text-good" aria-hidden="true" /> : <ChevronRightIcon size={18} className="go" />}
    </li>); };
  return (
    <>
      {next.length > 0 && <ul className="rows">{next.map(row)}</ul>}
      {ts.length > 0 && <div className={next.length ? "border-t border-hair" : ""}><TaskRows x={x} tasks={ts} now={now} today={today} person={false} /></div>}
      {!next.length && !ts.length && <p className="py-1 text-tx2">Nada marcado.</p>}
      <div className="mt-3 flex flex-wrap gap-2.5"><button type="button" className="btn btn-sm btn-line" onClick={() => openCreate({ ...seed, kind: "visit" })}><CalendarIcon size={18} />Marcar visita</button><button type="button" className="btn btn-sm btn-line" onClick={() => openCreate({ ...seed, kind: "task" })}><PlusIcon size={18} />Tarefa</button></div>
      {old.length > 0 && <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-tx2 [&::-webkit-details-marker]:hidden">Já passou ({old.length})<ChevronDownIcon size={16} strokeWidth={2.2} /></summary><ul className="rows">{old.map(row)}</ul></details>}
      <Details x={x} today={today} />
    </>
  );
}

/** Uma pergunta por vez. A que está sendo respondida fica na tela até a pessoa terminar de anotar, mesmo que a lista já tenha mudado. */
function Asks({ items, today, className }: { items: App[]; today: string; className: string }) {
  const [held, setHeld] = useState<App | null>(null);
  const a = held ?? items[0];
  if (!a) return null;
  const rest = items.filter((i) => i.id !== a.id).length;
  return (
    <div className={className}>
      <Outcome key={a.id} a={toPast(a, today)} onNote={() => setHeld(a)} onDone={() => setHeld(null)} />
      {rest > 0 && <p className="hint px-1 pt-2">Mais {rest} {rest === 1 ? "compromisso" : "compromissos"} sem resposta.</p>}
    </div>
  );
}

export function AgendaView({ apps, pending, tasks, now: first }: { apps: App[]; pending: App[]; tasks: Task[]; now: string }) {
  const x = useActions(apps, tasks);
  const { list, moved, gone, ticked, toggle, removeTask, setOpen } = x;
  const [now, setNow] = useState(() => new Date(first).getTime());
  useEffect(() => { const t = window.setInterval(() => document.visibilityState === "visible" && setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);
  const today = dayKey(new Date(now));
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const byDay = useMemo(() => { const m = new Map<string, App[]>(); list.forEach((a) => { const k = dayKey(a.starts); m.set(k, [...(m.get(k) ?? []), a]); }); return m; }, [list]);
  const asks = pending.filter((a) => !gone.includes(a.id) && !moved[a.id]);

  const ts = tasks.filter((t) => !gone.includes(t.id));
  const openTasks = ts.filter((t) => !t.done), doneTasks = ts.filter((t) => t.done);
  const shown = all ? openTasks : openTasks.slice(0, 5);
  const isToday = day === today;
  const soon = isToday ? [...byDay.entries()].filter(([k, v]) => k > today && v.some((a) => a.status === "scheduled")).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 4) : [];

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div>
        <header className="ph !pb-2 lg:!min-h-0 lg:!pb-3 lg:!pr-0">
          <div className="ph-row !flex-nowrap"><h1>Agenda</h1>
            <button type="button" className="flex min-h-11 items-center gap-1.5 font-semibold text-tx2" onClick={() => setMonth(day.slice(0, 7))} aria-haspopup="dialog">{cap(wd(day, { month: "long" }))}<ChevronDownIcon size={17} strokeWidth={2.2} /></button></div>
        </header>
        <Weeks day={day} today={today} onDay={setDay} has={(k) => (byDay.get(k) ?? []).some((a) => a.status !== "canceled")} />
        <div className="border-t border-hair pt-4">
          {isToday && <h2 className="sr-only">Hoje</h2>}
          {isToday && <Asks items={asks} today={today} className="mb-3.5 lg:hidden" />}
          {!isToday && <h2 className="pb-1 text-[1.25rem] font-semibold leading-7 tracking-[-0.022em]">{longDay(day, today)}</h2>}
          <Day items={byDay.get(day) ?? []} now={now} today={isToday} onOpen={setOpen} empty={<div className="flex items-center justify-between gap-4 py-3"><p className="text-tx2">{isToday ? "Hoje está livre." : "Nada marcado nesse dia."}</p><button type="button" className="mini" onClick={() => openCreate({ kind: "visit", day })}><PlusIcon size={17} />Marcar</button></div>} />
        </div>
      </div>

      <div className="lg:pt-[4.625rem]">
        <Asks items={asks} today={today} className="hidden lg:block" />
        <section aria-labelledby="tarefas">
          <div className="sh"><h2 id="tarefas">Tarefas</h2><button type="button" onClick={() => openCreate({ kind: "task" })}>Nova tarefa</button></div>
          {openTasks.length === 0 ? <p className="flex items-center gap-2.5 py-1 text-tx2"><CheckIcon size={18} strokeWidth={2.2} className="text-good" />Nenhuma tarefa aberta.</p> : (
            <TaskRows x={x} tasks={shown} now={now} today={today} />
          )}
          {openTasks.length > 5 && <button type="button" className="mini mt-2" onClick={() => setAll((v) => !v)}>{all ? "Mostrar menos" : `Ver todas (${openTasks.length})`}</button>}
          {doneTasks.length > 0 && (
            <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-tx2 [&::-webkit-details-marker]:hidden">Concluídas<ChevronDownIcon size={16} strokeWidth={2.2} /></summary>
              <ul>{doneTasks.map((t) => { const on = ticked[t.id] ?? true; return <li key={t.id} className="flex items-center gap-3.5 py-2"><button type="button" className="tick" aria-pressed={on} aria-label={`${on ? "Reabrir" : "Concluir"}: ${t.title}`} onClick={() => void toggle(t, !on)}><Tick /></button><span className={`min-w-0 flex-1 ${on ? "text-muted line-through decoration-1" : ""}`}>{t.title}</span><button type="button" className="icb text-muted" aria-label={`Excluir: ${t.title}`} onClick={() => removeTask(t)}><TrashIcon size={18} /></button></li>; })}</ul>
            </details>
          )}
        </section>
        {soon.length > 0 && (
          <section aria-label="Próximos dias">
            {soon.map(([k, v]) => <div key={k}><div className="sh !pb-1"><h2>{longDay(k, today)}</h2></div><Day items={v} now={now} today={false} onOpen={setOpen} compact /></div>)}
          </section>
        )}
      </div>

      <Details x={x} today={today} />
      <MonthSheet month={month} day={day} today={today} onMonth={setMonth} onDay={(k) => { setDay(k); setMonth(null); }} count={(k) => (byDay.get(k) ?? []).filter((a) => a.status !== "canceled").length} />
    </div>
  );
}

function dueText(due: string, today: string, late: boolean) {
  const k = dayKey(due), t = fmtTime(due);
  if (late) return k === today ? `Era para as ${t}` : k === addDays(today, -1) ? "Era para ontem" : `Era para ${wd(k, { day: "numeric", month: "long" })}`;
  return k === today ? `Até as ${t}` : k === addDays(today, 1) ? `Amanhã, ${t}` : `${cap(wd(k, { weekday: "short", day: "numeric", month: "short" }).replace(",", "").replace(/ de /g, " "))}, ${t}`;
}

/** Semanas que deslizam para o lado: uma para trás, seis para a frente. */
function Weeks({ day, today, onDay, has }: { day: string; today: string; onDay: (k: string) => void; has: (k: string) => boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const start = monday(today), weeks = Array.from({ length: 8 }, (_, i) => addDays(start, (i - 1) * 7));
  const idx = Math.max(0, weeks.indexOf(monday(day)));
  const [at, setAt] = useState(idx);
  useEffect(() => { const r = ref.current; if (r) r.scrollTo({ left: r.clientWidth * idx, behavior: "instant" as ScrollBehavior }); setAt(idx); }, [idx]);
  const go = (n: number) => { const r = ref.current; if (r) r.scrollTo({ left: r.clientWidth * (at + n), behavior: "smooth" }); };
  return (
    <div className="flex items-center gap-1">
      <button type="button" className="icb hidden text-tx2 disabled:opacity-30 lg:inline-flex" aria-label="Semana anterior" disabled={at <= 0} onClick={() => go(-1)}><ChevronLeftIcon size={20} /></button>
      <div ref={ref} className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {weeks.map((w) => (
          <div key={w} className="week w-full shrink-0 snap-start !mx-0" role="group" aria-label={`Semana de ${wd(w, { day: "numeric", month: "long" })}`}>
            {Array.from({ length: 7 }, (_, i) => addDays(w, i)).map((k) => <button key={k} type="button" className={`${has(k) ? "has" : ""} ${k === today ? "hoje" : ""}`} aria-pressed={k === day} aria-label={`${wd(k, { weekday: "long", day: "numeric", month: "long" })}${has(k) ? ", com compromisso" : ""}`} onClick={() => onDay(k)}>{wd(k, { weekday: "short" })}<b>{Number(k.slice(8))}</b><i /></button>)}
          </div>
        ))}
      </div>
      <button type="button" className="icb hidden text-tx2 disabled:opacity-30 lg:inline-flex" aria-label="Próxima semana" disabled={at >= weeks.length - 1} onClick={() => go(1)}><ChevronRightIcon size={20} /></button>
    </div>
  );
}

function Day({ items, now, today, onOpen, empty = null, compact = false }: { items: App[]; now: number; today: boolean; onOpen: (a: App) => void; empty?: React.ReactNode; compact?: boolean }) {
  if (!items.length) return <>{empty}</>;
  const cut = today ? (() => { const i = items.findIndex((a) => new Date(a.starts).getTime() > now); return i === -1 ? items.length : i; })() : 0;
  const nextIdx = items.findIndex((a, i) => i >= cut && a.status === "scheduled");
  const line = <div className="now" suppressHydrationWarning><span suppressHydrationWarning>{fmtTime(new Date(now))}</span><i /></div>;
  return (
    <div className="tl">
      {items.map((a, i) => {
        const past = today && i < cut, off = a.status === "canceled" || a.status === "no_show";
        const big = !compact && i === nextIdx && today;
        const sub = [a.person ? typeName(a.type) : null, a.property?.title ?? a.location].filter(Boolean).join(", ");
        return (
          <div key={a.id}>
            {today && i === cut && line}
            {big ? (
              <div className="tl-next grid grid-cols-[3.375rem_minmax(0,1fr)] gap-x-3 py-4">
                <span className="t leading-[1.6875rem]">{fmtTime(a.starts)}</span>
                <div>
                  <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3.5">
                    <div className="min-w-0"><h3 className="text-[1.3125rem] !font-semibold leading-[1.6875rem] !tracking-[-0.024em]"><button type="button" className="hit text-left" onClick={() => onOpen(a)}>{a.person ? `${typeName(a.type)} com ${a.person}` : a.title}</button></h3><p className="mt-0.5 text-tx2">{[a.property?.title, a.property?.hood ?? a.location].filter(Boolean).join(", ") || a.title}</p></div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {a.property?.image && <img src={a.property.image} alt="" className="thumb h-[4.875rem] w-[5.75rem] !rounded-2xl" />}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {a.wa && <a className="btn btn-sm btn-gold" href={`https://wa.me/${a.wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Chamar{a.person ? ` ${a.person.split(" ")[0]}` : ""}</a>}
                    {isUrl(a.location) ? <a className="btn btn-sm btn-line" href={a.location!} target="_blank" rel="noopener noreferrer"><OpenIcon size={17} />Entrar</a> : a.place && a.type !== "call" && <a className="btn btn-sm btn-line" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a.place)}`} target="_blank" rel="noopener noreferrer"><RouteIcon size={18} />Rota</a>}
                    {!a.wa && fileOf(a) && <Link className="btn btn-sm btn-line" href={fileOf(a)!}><UserIcon size={18} />Ficha</Link>}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`tl-r ${past || off || a.status === "done" ? "tl-done" : ""} ${i > 0 && i !== cut ? "before:absolute before:left-[4.125rem] before:right-0 before:top-0 before:h-px before:bg-hair" : ""}`}>
                <span className="t">{fmtTime(a.starts)}</span>
                <div className="min-w-0"><h3 className={off ? "line-through decoration-1" : ""}><button type="button" className="hit text-left" onClick={() => onOpen(a)}>{a.person ?? a.title}</button></h3>{!past && sub && <p className="truncate">{sub}</p>}</div>
                {a.status === "done" ? <CheckIcon size={18} strokeWidth={2.2} className="text-good" aria-label="Feito" /> : off ? <span className="hint">{a.status === "canceled" ? "cancelado" : "não aconteceu"}</span> : !past && a.property?.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={a.property.image} alt="" className="thumb" /> : <ChevronRightIcon size={17} className="text-muted" />}
              </div>
            )}
          </div>
        );
      })}
      {today && cut === items.length && line}
    </div>
  );
}

function AppSheet({ a, today, onClose, onStatus, onRemove }: { a: App | null; today: string; onClose: () => void; onStatus: (a: App, s: AppointmentStatus, t: string) => Promise<void>; onRemove: (a: App) => void }) {
  const [again, setAgain] = useState(false);
  const [keep, setKeep] = useState<App | null>(a);
  useEffect(() => { if (a) setKeep(a); }, [a]);
  const x = a ?? keep;
  return (
    <>
      <Sheet open={a !== null} onClose={onClose} label="Compromisso">{x && (
        <div className="lg:pt-4">
          <p className="text-tx2">{typeName(x.type)}</p>
          <h2 className="text-[1.5rem] font-semibold leading-[1.875rem] tracking-[-0.03em]">{x.title}</h2>
          <p className="mt-1 flex items-center gap-2 font-semibold"><CalendarIcon size={18} className="text-tx2" />{longDay(dayKey(x.starts), today)}, {fmtTime(x.starts)}{x.ends ? ` às ${fmtTime(x.ends)}` : ""}</p>
          {(x.person || x.property) && (
            <ul className="rows mt-3 panel px-3.5">
              {x.person && <li className="row"><Avatar name={x.person} size={52} /><div className="min-w-0"><h3>{fileOf(x) ? <Link href={fileOf(x)!} className="hit">{x.person}</Link> : x.person}</h3><p>Ver ficha</p></div>{x.wa ? <a className="wa up" href={`https://wa.me/${x.wa}`} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${x.person} no WhatsApp`}><WhatsAppIcon size={20} /></a> : <ChevronRightIcon size={18} className="go" />}</li>}
              {x.property && <li className="row">{x.property.image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={x.property.image} alt="" className="thumb" /> : <span className="thumb" />}<div className="min-w-0"><h3><Link href={`/app/imoveis/${x.property.id}`} className="hit">{x.property.title}</Link></h3>{x.property.hood && <p>{x.property.hood}</p>}</div><ChevronRightIcon size={18} className="go" /></li>}
            </ul>
          )}
          {x.location && <p className="mt-3 text-tx2">{isUrl(x.location) ? <a href={x.location} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-4">{x.location}</a> : x.location}</p>}
          {x.notes && <p className="mt-3 whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{x.notes}</p>}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {x.status === "scheduled" ? (
              <>
                <button type="button" className="btn btn-gold" onClick={() => void onStatus(x, "done", "Marcado como feito")}><CheckIcon size={19} strokeWidth={2.2} />Aconteceu</button>
                <button type="button" className="btn btn-line" onClick={() => setAgain(true)}>Remarcar</button>
                <button type="button" className="btn btn-line" onClick={() => void onStatus(x, "no_show", "Marcado: não aconteceu")}>Não veio</button>
                <button type="button" className="btn btn-line" onClick={() => void onStatus(x, "canceled", "Compromisso cancelado")}>Cancelar</button>
              </>
            ) : <button type="button" className="btn btn-line col-span-2" onClick={() => void onStatus(x, "scheduled", "Voltou para a agenda")}>Voltar para a agenda</button>}
          </div>
          <div className="mt-2 flex justify-center gap-2">
            {x.place && !isUrl(x.location) && <a className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-tx2" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(x.place)}`} target="_blank" rel="noopener noreferrer"><RouteIcon size={18} />Rota</a>}
            <button type="button" className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-bad" onClick={async () => { if (x.status === "done" && !(await ask({ title: "Excluir este compromisso?", text: "Ele já aconteceu. O que você anotou no histórico continua lá.", yes: "Excluir", danger: true }))) return; onRemove(x); }}><TrashIcon size={18} />Excluir</button>
          </div>
        </div>)}
      </Sheet>
      {x && <Reschedule key={x.id} id={x.id} title={x.title} from={isoToLocalInput(x.starts)} open={again} onClose={() => setAgain(false)} onDone={onClose} />}
    </>
  );
}

function MonthSheet({ month, day, today, onMonth, onDay, count }: { month: string | null; day: string; today: string; onMonth: (m: string | null) => void; onDay: (k: string) => void; count: (k: string) => number }) {
  const m = month ?? day.slice(0, 7);
  const first = `${m}-01`, start = monday(first);
  const step = (n: number) => { const d = new Date(`${first}T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); onMonth(d.toISOString().slice(0, 7)); };
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((k, i) => i < 35 || k.slice(0, 7) === m);
  return (
    <Sheet open={month !== null} onClose={() => onMonth(null)} label="Escolher o dia">
      <div className="flex items-center justify-between lg:pt-4"><button type="button" className="icb -ml-2" aria-label="Mês anterior" onClick={() => step(-1)}><ChevronLeftIcon size={20} /></button><h2 className="text-lg font-semibold">{cap(wd(first, { month: "long", year: "numeric" }))}</h2><button type="button" className="icb -mr-2" aria-label="Próximo mês" onClick={() => step(1)}><ChevronRightIcon size={20} /></button></div>
      <div className="mt-2 grid grid-cols-7 text-center text-[0.8125rem] text-muted" aria-hidden="true">{["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => <span key={d} className="py-1.5">{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((k) => { const n = count(k), on = k === day; return <button key={k} type="button" aria-pressed={on} aria-label={`${wd(k, { day: "numeric", month: "long" })}${n ? `, ${n} ${n === 1 ? "compromisso" : "compromissos"}` : ""}`} onClick={() => onDay(k)} className={`relative mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-2xl font-semibold tabular-nums ${on ? "bg-strong text-[color:var(--c-strong-tx)]" : k === today ? "text-accent" : k.slice(0, 7) !== m ? "text-muted opacity-50" : ""}`}>{Number(k.slice(8))}{n > 0 && <i className={`absolute bottom-1.5 h-1 w-1 rounded-full ${on ? "bg-gold" : "bg-[color:var(--c-goldline)]"}`} />}</button>; })}
      </div>
      <button type="button" className="btn btn-line mt-4 w-full" onClick={() => onDay(today)}>Ir para hoje</button>
    </Sheet>
  );
}
