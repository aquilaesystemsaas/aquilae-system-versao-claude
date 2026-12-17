"use client";

import { useId, useState, useTransition } from "react";
import { createAppointment, createTask } from "@/app/app/crm-actions";
import { appointmentTypes, taskPriorities, type AppointmentType, type TaskPriority } from "@/lib/crm";

export type Option = { id: string; label: string };
type Links = { leadId?: string; contactId?: string; propertyId?: string; contacts?: Option[]; properties?: Option[] };

function Status({ msg }: { msg: { ok: boolean; text: string } | null }) {
  return <span role={msg?.ok === false ? "alert" : "status"} className={`text-sm ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</span>;
}

export function TaskForm({ leadId, contactId, propertyId, contacts, properties }: Links) {
  const uid = useId();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget; const d = new FormData(f);
        start(async () => {
          const r = await createTask({
            title: String(d.get("title") ?? ""), due: String(d.get("due") ?? "") || null, priority: String(d.get("priority") ?? "medium"),
            description: String(d.get("description") ?? ""), leadId, contactId: contactId ?? (String(d.get("contact") ?? "") || null), propertyId: String(d.get("property") ?? "") || propertyId || null,
          });
          if (r.ok) { f.reset(); setMsg({ ok: true, text: "Tarefa criada." }); } else setMsg({ ok: false, text: r.error ?? "Erro." });
        });
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-ti`} className="text-sm font-medium">O que precisa fazer?</label>
        <input id={`${uid}-ti`} name="title" required maxLength={200} className="field" placeholder="Ex.: Ligar para retornar a proposta" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-du`} className="text-sm font-medium">Até quando? <span className="font-normal text-muted">(opcional)</span></label>
          <input id={`${uid}-du`} name="due" type="datetime-local" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-pr`} className="text-sm font-medium">Prioridade</label>
          <select id={`${uid}-pr`} name="priority" defaultValue="medium" className="field">
            {(Object.keys(taskPriorities) as TaskPriority[]).map((k) => <option key={k} value={k}>{taskPriorities[k]}</option>)}
          </select>
        </div>
      </div>
      {(contacts || properties) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {contacts && (
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-co`} className="text-sm font-medium">Contato <span className="font-normal text-muted">(opcional)</span></label>
              <select id={`${uid}-co`} name="contact" defaultValue="" className="field"><option value="">Nenhum</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </div>
          )}
          {properties && (
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-pp`} className="text-sm font-medium">Imóvel <span className="font-normal text-muted">(opcional)</span></label>
              <select id={`${uid}-pp`} name="property" defaultValue="" className="field"><option value="">Nenhum</option>{properties.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-dark !py-2.5">{pending ? "Salvando..." : "Criar tarefa"}</button>
        <Status msg={msg} />
      </div>
    </form>
  );
}

export function AppointmentForm({ leadId, contactId, propertyId, contacts, properties, defaultType = "visit" }: Links & { defaultType?: AppointmentType }) {
  const uid = useId();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget; const d = new FormData(f);
        start(async () => {
          const r = await createAppointment({
            title: String(d.get("title") ?? ""), type: String(d.get("type") ?? "visit"), start: String(d.get("start") ?? ""), minutes: Number(d.get("minutes") ?? 60),
            location: String(d.get("location") ?? ""), notes: String(d.get("notes") ?? ""), leadId, contactId: contactId ?? (String(d.get("contact") ?? "") || null),
            propertyId: String(d.get("property") ?? "") || propertyId || null, reminderMinutes: d.get("reminder") === "" ? null : Number(d.get("reminder")),
          });
          if (r.ok) { f.reset(); setMsg({ ok: true, text: "Compromisso agendado." }); } else setMsg({ ok: false, text: r.error ?? "Erro." });
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-ti`} className="text-sm font-medium">Título</label>
          <input id={`${uid}-ti`} name="title" required maxLength={200} className="field" placeholder="Ex.: Visita ao apartamento da Rua A" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-ty`} className="text-sm font-medium">Tipo</label>
          <select id={`${uid}-ty`} name="type" defaultValue={defaultType} className="field">
            {(Object.keys(appointmentTypes) as AppointmentType[]).map((k) => <option key={k} value={k}>{appointmentTypes[k]}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-st`} className="text-sm font-medium">Data e hora</label>
          <input id={`${uid}-st`} name="start" type="datetime-local" required className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-mi`} className="text-sm font-medium">Duração</label>
          <select id={`${uid}-mi`} name="minutes" defaultValue="60" className="field">
            {[[30, "30 minutos"], [60, "1 hora"], [90, "1h30"], [120, "2 horas"], [240, "4 horas"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-re`} className="text-sm font-medium">Lembrete</label>
          <select id={`${uid}-re`} name="reminder" defaultValue="60" className="field">
            <option value="">Sem lembrete</option><option value="30">30 min antes</option><option value="60">1 hora antes</option><option value="1440">1 dia antes</option>
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-lo`} className="text-sm font-medium">Local <span className="font-normal text-muted">(opcional)</span></label>
        <input id={`${uid}-lo`} name="location" maxLength={300} className="field" placeholder="Endereço ou link da reunião" />
      </div>
      {(contacts || properties) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {contacts && (
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-co`} className="text-sm font-medium">Contato <span className="font-normal text-muted">(opcional)</span></label>
              <select id={`${uid}-co`} name="contact" defaultValue="" className="field"><option value="">Nenhum</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </div>
          )}
          {properties && (
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-pp`} className="text-sm font-medium">Imóvel <span className="font-normal text-muted">(opcional)</span></label>
              <select id={`${uid}-pp`} name="property" defaultValue="" className="field"><option value="">Nenhum</option>{properties.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </div>
          )}
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-no`} className="text-sm font-medium">Observações <span className="font-normal text-muted">(opcional)</span></label>
        <textarea id={`${uid}-no`} name="notes" rows={2} maxLength={2000} className="field" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-dark !py-2.5">{pending ? "Salvando..." : "Agendar"}</button>
        <Status msg={msg} />
      </div>
    </form>
  );
}
