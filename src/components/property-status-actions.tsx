"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProperty, setPropertyStatus } from "@/app/app/imoveis/actions";
import { statuses } from "@/lib/properties";

export function StatusActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function change(next: string) {
    setError(null);
    start(async () => {
      const r = await setPropertyStatus(id, next);
      if (!r.ok) return setError(r.error ?? "Erro.");
      router.refresh();
    });
  }
  function remove() {
    if (!confirm("Excluir este imóvel e todas as suas fotos? Esta ação não pode ser desfeita.")) return;
    start(async () => {
      const r = await deleteProperty(id);
      if (!r.ok) return setError(r.error ?? "Erro.");
      router.push("/app/imoveis");
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="status" className="sr-only">Situação</label>
      <select id="status" value={status} disabled={pending} onChange={(e) => change(e.target.value)} className="field !w-auto !py-2 text-sm">
        {Object.entries(statuses).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
      </select>
      <button type="button" onClick={remove} disabled={pending} className="rounded-full px-4 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-50">Excluir</button>
      {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}
