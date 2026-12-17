"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteContact } from "@/app/app/contatos/actions";

export function DeleteContactButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <div>
      <button type="button" disabled={pending} className="min-h-11 text-sm text-red-700 underline"
        onClick={() => { if (confirm(`Excluir o contato ${name}? O histórico dele também será apagado. Isso não pode ser desfeito.`)) start(async () => { const r = await deleteContact(id); if (r.ok) router.push("/app/contatos"); else setErr(r.error ?? "Erro."); }); }}>
        {pending ? "Excluindo..." : "Excluir contato"}
      </button>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </div>
  );
}
