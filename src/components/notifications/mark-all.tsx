"use client";
import { useTransition } from "react";
import { markAllRead } from "@/app/app/notificacoes/actions";

export function MarkAllButton() {
  const [pending, start] = useTransition();
  return <button type="button" className="chip-btn" disabled={pending} onClick={() => start(async () => { await markAllRead(); window.dispatchEvent(new Event("aq-lidos")); })}>{pending ? "Marcando..." : "Marcar todas como lidas"}</button>;
}
