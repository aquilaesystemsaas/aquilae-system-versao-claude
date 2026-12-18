"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteAppointment, deleteTask, setAppointmentStatus, setTaskDone } from "@/app/app/crm-actions";
import { appointmentStatuses, appointmentTypes, taskPriorities, type AppointmentStatus, type AppointmentType, type TaskPriority } from "@/lib/crm";

export type TaskView = {
  id: string; title: string; description: string | null; dueLabel: string | null; overdue: boolean; priority: TaskPriority; done: boolean;
  contact?: { id: string; name: string } | null; lead?: { id: string; name: string } | null; property?: string | null;
};
export type AppointmentView = {
  id: string; title: string; type: AppointmentType; timeLabel: string; location: string | null; notes: string | null; status: AppointmentStatus;
  contact?: { id: string; name: string } | null; lead?: { id: string; name: string } | null; property?: string | null;
};

function Links({ contact, lead, property }: { contact?: { id: string; name: string } | null; lead?: { id: string; name: string } | null; property?: string | null }) {
  const parts: React.ReactNode[] = [];
  if (contact) parts.push(<Link key="c" href={`/app/contatos/${contact.id}`} className="underline">{contact.name}</Link>);
  else if (lead) parts.push(<Link key="l" href={`/app/leads/${lead.id}`} className="underline">{lead.name}</Link>);
  if (property) parts.push(<span key="p">Imóvel {property}</span>);
  if (parts.length === 0) return null;
  return <p className="mt-0.5 text-xs text-muted">{parts.map((p, i) => <span key={i}>{i > 0 && " · "}{p}</span>)}</p>;
}

export function TaskItem({ t }: { t: TaskView }) {
  const [done, setDone] = useState(t.done);
  const [gone, setGone] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  if (gone) return null;
  return (
    <li className="flex items-start gap-3 rounded-xl border border-line bg-white p-3">
      <input type="checkbox" checked={done} disabled={pending} aria-label={`Concluir tarefa: ${t.title}`} className="mt-1 h-6 w-6 shrink-0 accent-[#7BA3CC]"
        onChange={(e) => { const v = e.target.checked; setDone(v); start(async () => { const r = await setTaskDone(t.id, v); if (!r.ok) { setDone(!v); setErr(r.error ?? "Erro."); } else setErr(""); }); }} />
      <div className="min-w-0 flex-1">
        <p className={`font-medium ${done ? "text-muted line-through" : ""}`}>{t.title}</p>
        <p className="mt-0.5 text-xs text-muted">
          {t.dueLabel && <span className={t.overdue && !done ? "font-semibold text-red-700" : ""}>{t.overdue && !done ? "Atrasada · " : "Até "}{t.dueLabel}</span>}
          {t.dueLabel && " · "}Prioridade {taskPriorities[t.priority].toLowerCase()}
        </p>
        {t.description && <p className="mt-1 text-sm text-muted">{t.description}</p>}
        <Links contact={t.contact} lead={t.lead} property={t.property} />
        {err && <p role="alert" className="mt-1 text-xs text-red-700">{err}</p>}
      </div>
      <button type="button" disabled={pending} className="min-h-11 min-w-11 shrink-0 text-xs text-red-700 underline" aria-label={`Excluir tarefa: ${t.title}`}
        onClick={() => { if (confirm("Excluir esta tarefa?")) start(async () => { const r = await deleteTask(t.id); if (r.ok) setGone(true); else setErr(r.error ?? "Erro."); }); }}>Excluir</button>
    </li>
  );
}

export function AppointmentItem({ a }: { a: AppointmentView }) {
  const [status, setStatus] = useState<AppointmentStatus>(a.status);
  const [gone, setGone] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  if (gone) return null;
  const change = (s: AppointmentStatus) => start(async () => { const prev = status; setStatus(s); const r = await setAppointmentStatus(a.id, s); if (!r.ok) { setStatus(prev); setErr(r.error ?? "Erro."); } else setErr(""); });
  const tone = status === "scheduled" ? "" : "opacity-70";
  return (
    <li className={`rounded-xl border border-line bg-white p-3 ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{a.title}</p>
          <p className="mt-0.5 text-xs text-muted">{a.timeLabel} · {appointmentTypes[a.type]}{status !== "scheduled" && <> · <span className="font-semibold">{appointmentStatuses[status]}</span></>}</p>
          {a.location && <p className="mt-0.5 text-xs text-muted">Local: {a.location}</p>}
          <Links contact={a.contact} lead={a.lead} property={a.property} />
          {a.notes && <p className="mt-1 text-sm text-muted">{a.notes}</p>}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4">
        {status === "scheduled" ? (
          <>
            <button type="button" disabled={pending} className="min-h-11 text-sm font-medium underline" onClick={() => change("done")}>Marcar como realizado</button>
            <button type="button" disabled={pending} className="min-h-11 text-sm underline" onClick={() => change("no_show")}>Não compareceu</button>
            <button type="button" disabled={pending} className="min-h-11 text-sm underline" onClick={() => change("canceled")}>Cancelar</button>
          </>
        ) : (
          <button type="button" disabled={pending} className="min-h-11 text-sm underline" onClick={() => change("scheduled")}>Voltar para agendado</button>
        )}
        <button type="button" disabled={pending} className="min-h-11 text-sm text-red-700 underline" aria-label={`Excluir compromisso: ${a.title}`}
          onClick={() => { if (confirm("Excluir este compromisso?")) start(async () => { const r = await deleteAppointment(a.id); if (r.ok) setGone(true); else setErr(r.error ?? "Erro."); }); }}>Excluir</button>
      </div>
      {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
    </li>
  );
}
