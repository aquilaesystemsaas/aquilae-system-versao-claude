"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteContact } from "@/app/app/contatos/actions";
import { act } from "@/lib/act";
import { TrashIcon } from "../icons";
import { ask, toast } from "../ui/feedback";

export function DeleteContactButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className="mini mini-bad !min-h-11" onClick={async () => {
      if (!(await ask({ title: `Excluir ${name}?`, text: "O histórico desse contato também é apagado. Isso não tem volta.", yes: "Excluir contato", danger: true }))) return;
      start(async () => { const r = await act(deleteContact(id)); if (r.ok) { toast("Contato excluído"); router.push("/app/contatos"); } else toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); });
    }}>{pending ? <span className="spin" /> : <TrashIcon size={17} />}Excluir contato</button>
  );
}
