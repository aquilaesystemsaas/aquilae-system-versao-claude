"use client";
import { useState, useTransition } from "react";
import { setNotificationPreference } from "@/app/app/notificacoes/actions";
import { act } from "@/lib/act";
import { notificationEvents, type NotificationEvent } from "@/lib/notifications";
import { toast } from "../ui/feedback";

export type PrefMap = Record<NotificationEvent, { in_app: boolean; push: boolean }>;

/** Escolha de quais avisos receber: no app (sino) e no celular. */
export function NotificationPreferences({ initial }: { initial: PrefMap }) {
  const [v, setV] = useState(initial);
  const [, start] = useTransition();

  function change(ev: NotificationEvent, ch: "in_app" | "push", on: boolean) {
    const prev = v;
    setV({ ...v, [ev]: { ...v[ev], [ch]: on } });
    start(async () => { const r = await act(setNotificationPreference(ev, ch, on)); if (!r.ok) { setV(prev); toast("Não foi possível salvar. Tente de novo.", { bad: true }); } });
  }

  return (
    <div>
      <div className="flex items-center justify-end gap-3 text-[0.8125rem] font-semibold text-tx2" aria-hidden="true"><span className="w-12 text-center">No app</span><span className="w-12 text-center">Celular</span></div>
      <ul className="rows rows-0">
        {(Object.keys(notificationEvents) as NotificationEvent[]).map((ev) => (
          <li key={ev} className="flex items-center gap-3 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{notificationEvents[ev].label}</p>
              <p className="hint">{notificationEvents[ev].hint}</p>
            </div>
            <span className="flex w-12 justify-center"><Switch label={`${notificationEvents[ev].label} no app`} on={v[ev].in_app} onChange={(x) => change(ev, "in_app", x)} /></span>
            {/* sem o aviso no app não há o que mandar para o celular */}
            <span className="flex w-12 justify-center"><Switch label={`${notificationEvents[ev].label} no celular`} on={v[ev].in_app && v[ev].push} disabled={!v[ev].in_app} onChange={(x) => change(ev, "push", x)} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="switch"><span /></button>
  );
}
