"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProperty, setPropertyStatus } from "@/app/app/imoveis/actions";
import { act } from "@/lib/act";
import { statuses } from "@/lib/properties";
import { CheckIcon, ChevronDownIcon, TrashIcon } from "./icons";
import { ask, toast } from "./ui/feedback";
import { Sheet } from "./ui/sheet";

const about: Record<string, string> = { published: "Aparece no seu site", hidden: "Só você vê, sem apagar nada", sold: "Sai do site e entra nas vendas", rented: "Sai do site enquanto está alugado", draft: "Ainda sendo preparado", archived: "Guardado fora da lista" };

/** Situação do imóvel: um toque abre as opções, outro muda. */
export function StatusActions({ id, status, title }: { id: string; status: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(status);
  const [pending, start] = useTransition();

  const change = (next: string, old: string, undo = false) => {
    setOpen(false); setCur(next);
    start(async () => {
      const r = await act(setPropertyStatus(id, next));
      if (!r.ok) { setCur(old); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true, ms: 5000 }); return; }
      if (!undo) toast(next === "published" ? "Publicado" : `Agora está como ${statuses[next].label.toLowerCase()}`, { action: "Desfazer", onAction: () => change(old, next, true) });
    });
  };
  const remove = async () => {
    setOpen(false);
    if (!(await ask({ title: `Excluir ${title}?`, text: "As fotos também são apagadas. Isso não tem volta. Se quiser só tirar da lista, use Arquivado.", yes: "Excluir imóvel", danger: true }))) return;
    start(async () => { const r = await act(deleteProperty(id)); if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true, ms: 6000 }); return; } toast("Imóvel excluído"); router.push("/app/imoveis"); });
  };
  return (
    <>
      <button type="button" className="btn btn-sm btn-line" disabled={pending} aria-haspopup="dialog" onClick={() => setOpen(true)}><i className={`h-2 w-2 rounded-full ${cur === "published" ? "bg-[color:var(--c-green-tx)]" : cur === "sold" || cur === "rented" ? "bg-gold" : "bg-[color:var(--c-muted)]"}`} />{statuses[cur]?.label ?? cur}<ChevronDownIcon size={16} strokeWidth={2.2} /></button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Situação do imóvel">
        <h2 className="pt-1 text-[1.375rem] font-semibold leading-7 tracking-[-0.026em] lg:pt-4">Situação</h2>
        <ul className="rows rows-0 mt-2">
          {["published", "hidden", "sold", "rented", "draft", "archived"].map((k) => <li key={k} className="row row-2"><div><h3><button type="button" className="hit text-left" onClick={() => (k === cur ? setOpen(false) : change(k, cur))}>{statuses[k].label}</button></h3><p>{about[k]}</p></div>{k === cur && <CheckIcon size={20} strokeWidth={2.2} className="text-good" />}</li>)}
        </ul>
        <button type="button" className="mt-2 flex min-h-12 items-center gap-2 font-semibold text-bad" onClick={() => void remove()}><TrashIcon size={18} />Excluir imóvel</button>
      </Sheet>
    </>
  );
}
