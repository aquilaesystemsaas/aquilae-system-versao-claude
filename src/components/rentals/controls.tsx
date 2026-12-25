"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteRental, setRentalStatus, undoPayment } from "@/app/app/alugueis/actions";

export function UndoPayment({ paymentId, rentalId, label }: { paymentId: string; rentalId: string; label: string }) {
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <span className="shrink-0 text-right">
      <button type="button" disabled={pending} className="chip-btn" onClick={() => { if (confirm(`Desfazer o pagamento de ${label}? O mês volta a ficar em aberto.`)) start(async () => { const r = await undoPayment(paymentId, rentalId); setErr(r.ok ? "" : r.error ?? "Erro."); }); }}>{pending ? "..." : "Desfazer"}<span className="sr-only"> pagamento de {label}</span></button>
      {err && <span role="alert" className="block text-xs text-red-700">{err}</span>}
    </span>
  );
}

export function RentalStatusControls({ id, status, name }: { id: string; status: "active" | "ended"; name: string }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const ended = status === "ended";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} className="chip-btn" onClick={() => {
        if (ended || confirm("Encerrar este contrato? Os avisos param e o histórico continua guardado.")) start(async () => { const r = await setRentalStatus(id, ended ? "active" : "ended"); setErr(r.ok ? "" : r.error ?? "Erro."); });
      }}>{ended ? "Reabrir contrato" : "Encerrar contrato"}</button>
      <button type="button" disabled={pending} className="chip-btn chip-danger" onClick={() => {
        if (confirm(`Excluir o aluguel de ${name}? O histórico de pagamentos também será apagado e não dá para desfazer.`)) start(async () => { const r = await deleteRental(id); if (r.ok) router.push("/app/alugueis"); else setErr(r.error ?? "Erro."); });
      }}>Excluir</button>
      {err && <p role="alert" className="w-full text-sm text-red-700">{err}</p>}
    </div>
  );
}
