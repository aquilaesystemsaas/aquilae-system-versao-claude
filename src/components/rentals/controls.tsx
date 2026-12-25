"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteRental, setRentalStatus, undoPayment } from "@/app/app/alugueis/actions";
import { act } from "@/lib/act";
import { TrashIcon } from "../icons";
import { ask, toast } from "../ui/feedback";

export function UndoPayment({ paymentId, rentalId, label }: { paymentId: string; rentalId: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className="mini" onClick={async () => {
      if (!(await ask({ title: "Desfazer este pagamento?", text: `O aluguel de ${label} volta a ficar em aberto.`, yes: "Desfazer" }))) return;
      start(async () => { const r = await act(undoPayment(paymentId, rentalId)); toast(r.ok ? "Voltou a ficar em aberto" : r.error ?? "Não deu certo.", r.ok ? {} : { bad: true }); });
    }}>{pending && <span className="spin" />}Desfazer<span className="sr-only"> pagamento de {label}</span></button>
  );
}

export function RentalStatusControls({ id, status, name }: { id: string; status: "active" | "ended"; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const ended = status === "ended";
  const change = async () => {
    if (!ended && !(await ask({ title: "Encerrar este contrato?", text: "Os avisos param. O histórico continua guardado e você pode reabrir depois.", yes: "Encerrar" }))) return;
    start(async () => { const r = await act(setRentalStatus(id, ended ? "active" : "ended")); toast(r.ok ? (ended ? "Contrato reaberto" : "Contrato encerrado") : r.error ?? "Não deu certo.", r.ok ? {} : { bad: true }); });
  };
  const remove = async () => {
    if (!(await ask({ title: `Excluir o aluguel de ${name}?`, text: "O histórico de pagamentos também é apagado. Isso não tem volta.", yes: "Excluir", danger: true }))) return;
    start(async () => { const r = await act(deleteRental(id)); if (r.ok) { toast("Aluguel excluído"); router.push("/app/alugueis"); } else toast(r.error ?? "Não deu certo.", { bad: true }); });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} className="mini !min-h-11" onClick={change}>{ended ? "Reabrir contrato" : "Encerrar contrato"}</button>
      <button type="button" disabled={pending} className="mini mini-bad !min-h-11" onClick={remove}><TrashIcon size={17} />Excluir</button>
    </div>
  );
}
