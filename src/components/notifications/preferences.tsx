"use client";
import { useState, useTransition } from "react";
import { setNotificationPreference } from "@/app/app/notificacoes/actions";
import { notificationEvents, type NotificationEvent } from "@/lib/notifications";

export type PrefMap = Record<NotificationEvent, { in_app: boolean; push: boolean }>;

/** Escolha de quais avisos receber: no app (sino) e no celular. */
export function NotificationPreferences({ initial }: { initial: PrefMap }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState("");
  const [, start] = useTransition();

  function change(ev: NotificationEvent, ch: "in_app" | "push", on: boolean) {
    const prev = v;
    setV({ ...v, [ev]: { ...v[ev], [ch]: on } });
    setErr("");
    start(async () => { const r = await setNotificationPreference(ev, ch, on); if (!r.ok) { setV(prev); setErr("Não foi possível salvar. Tente de novo."); } });
  }

  return (
    <div>
      <div className="flex items-center justify-end gap-3 text-xs font-semibold text-muted" aria-hidden="true"><span className="w-14 text-center">No app</span><span className="w-14 text-center">Celular</span></div>
      <ul className="divide-y divide-line">
        {(Object.keys(notificationEvents) as NotificationEvent[]).map((ev) => (
          <li key={ev} className="flex items-center gap-3 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{notificationEvents[ev].label}</p>
              <p className="mt-0.5 text-sm text-muted">{notificationEvents[ev].hint}</p>
            </div>
            <span className="flex w-14 justify-center"><Switch label={`${notificationEvents[ev].label} no app`} on={v[ev].in_app} onChange={(x) => change(ev, "in_app", x)} /></span>
            {/* sem o aviso no app não há o que mandar para o celular */}
            <span className="flex w-14 justify-center"><Switch label={`${notificationEvents[ev].label} no celular`} on={v[ev].in_app && v[ev].push} disabled={!v[ev].in_app} onChange={(x) => change(ev, "push", x)} /></span>
          </li>
        ))}
      </ul>
      {err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}
    </div>
  );
}

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="switch"><span /></button>
  );
}
