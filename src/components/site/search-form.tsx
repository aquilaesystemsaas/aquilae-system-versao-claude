"use client";
import Form from "next/form";
import { propertyTypes } from "@/lib/properties";
import { SearchIcon } from "../icons";

/** Busca de uma linha: escreve o lugar e, se quiser, filtra. Na lista, o filtro vale na hora. */
export function SearchForm({ action, values = {}, auto = false, className = "" }: { action: string; values?: Record<string, string | undefined>; auto?: boolean; className?: string }) {
  const change = (e: { currentTarget: HTMLInputElement | HTMLSelectElement }) => { if (auto) e.currentTarget.form?.requestSubmit(); };
  const sel = "opt !min-h-11 appearance-none bg-transparent bg-[image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2216%22%20height=%2216%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%237B8AA0%22%20stroke-width=%222.2%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[position:right_.75rem_center] bg-no-repeat !pr-9";
  return (
    <Form action={action} role="search" aria-label="Buscar imóveis" className={`panel p-2.5 text-tx md:p-3 ${className}`}>
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1"><span className="sr-only">Bairro, cidade ou nome</span><SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 text-muted sm:block" /><input name="local" defaultValue={values.local ?? ""} maxLength={60} placeholder="Bairro ou cidade" enterKeyHint="search" className="field sm:!pl-11" /></label>
        <button type="submit" className="btn st-btn !min-h-[3.125rem] flex-none max-sm:!px-4"><SearchIcon size={20} className="sm:hidden" /><span className="max-sm:sr-only">Buscar</span></button>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2 [&>*]:flex-auto sm:[&>*]:flex-none max-sm:[&>.opt]:!text-sm" role="group" aria-label="Filtros">
        {([["", "Todos"], ["sale", "Comprar"], ["rent", "Alugar"]] as const).map(([k, l]) => <label key={k} className="opt !min-h-11"><input type="radio" name="finalidade" value={k} defaultChecked={(values.finalidade ?? "") === k} onChange={change} className="sr-only" />{l}</label>)}
        <select name="tipo" aria-label="Tipo de imóvel" defaultValue={values.tipo ?? ""} onChange={change} className={sel}><option value="">Tipo</option>{Object.entries(propertyTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select name="quartos" aria-label="Quartos" defaultValue={values.quartos ?? ""} onChange={change} className={sel}><option value="">Quartos</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} ou mais</option>)}</select>
        {auto && <select name="ordem" aria-label="Ordem" defaultValue={values.ordem ?? ""} onChange={change} className={sel}><option value="">Mais recentes</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select>}
      </div>
    </Form>
  );
}
