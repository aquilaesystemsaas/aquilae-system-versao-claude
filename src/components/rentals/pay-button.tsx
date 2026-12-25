"use client";
import { useState, useTransition } from "react";
import { payRent } from "@/app/app/alugueis/actions";

export function PayButton({ id, due, monthLabel, className = "btn btn-gold" }: { id: string; due: string; monthLabel: string; className?: string }) {
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" disabled={pending} className={className} onClick={() => start(async () => { const r = await payRent(id, due); setErr(r.ok ? "" : r.error ?? "Erro."); })}>
        {pending ? "Salvando..." : "Marcar como pago"}<span className="sr-only"> o aluguel de {monthLabel}</span>
      </button>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </>
  );
}
