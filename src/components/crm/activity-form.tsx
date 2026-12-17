"use client";

import { useId, useState, useTransition } from "react";
import { addActivity } from "@/app/app/crm-actions";
import { activityTypes, type ActivityType } from "@/lib/crm";

export function ActivityForm({ leadId, contactId, dealId }: { leadId?: string; contactId?: string; dealId?: string }) {
  const uid = useId();
  const [type, setType] = useState<ActivityType>("note");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addActivity({ leadId, contactId, dealId, type, text });
          if (r.ok) { setText(""); setMsg({ ok: true, text: "Registrado no histórico." }); } else setMsg({ ok: false, text: r.error ?? "Erro." });
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[11rem_1fr]">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-t`} className="text-sm font-medium">O que foi?</label>
          <select id={`${uid}-t`} value={type} onChange={(e) => setType(e.target.value as ActivityType)} className="field">
            {(Object.keys(activityTypes) as ActivityType[]).map((k) => <option key={k} value={k}>{activityTypes[k]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-x`} className="text-sm font-medium">Conte o que aconteceu</label>
          <textarea id={`${uid}-x`} rows={2} maxLength={5000} required value={text} onChange={(e) => setText(e.target.value)} className="field" placeholder="Ex.: Falei por telefone, quer ver o imóvel no sábado." />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-dark !py-2.5">{pending ? "Salvando..." : "Registrar"}</button>
        <span role={msg?.ok === false ? "alert" : "status"} className={`text-sm ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</span>
      </div>
    </form>
  );
}
