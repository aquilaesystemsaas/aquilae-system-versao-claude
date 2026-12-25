"use client";

import { useTransition } from "react";
import { payRent, undoPayment } from "@/app/app/alugueis/actions";
import { act } from "@/lib/act";
import { CheckIcon } from "../icons";
import { toast } from "../ui/feedback";

/** "Recebi" com um toque. O aviso que aparece depois deixa desfazer. */
export function PayButton({ id, due, monthLabel, className = "mini mini-gold" }: { id: string; due: string; monthLabel: string; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={className} onClick={() => start(async () => {
      const r = await act(payRent(id, due));
      if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
      const pay = r.paymentId;
      toast(`Recebido: ${monthLabel}`, pay ? { action: "Desfazer", onAction: () => { void act(undoPayment(pay, id)).then((u) => toast(u.ok ? "Voltou a ficar em aberto" : u.error ?? "Não deu certo.", u.ok ? {} : { bad: true })); } } : {});
    })}>
      {pending ? <span className="spin" /> : <CheckIcon size={18} strokeWidth={2.2} />}Recebi<span className="sr-only"> o aluguel de {monthLabel}</span>
    </button>
  );
}
