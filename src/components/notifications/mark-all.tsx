"use client";
import { useTransition } from "react";
import { markAllRead } from "@/app/app/notificacoes/actions";
import { act } from "@/lib/act";
import { toast } from "../ui/feedback";

export function MarkAllButton() {
  const [pending, start] = useTransition();
  return <button type="button" className="mini" disabled={pending} onClick={() => start(async () => { const r = await act(markAllRead()); if (r.ok) window.dispatchEvent(new Event("aq-lidos")); else toast("Não deu certo. Tente de novo.", { bad: true }); })}>{pending ? <span className="spin" /> : null}Marcar como lidos</button>;
}
