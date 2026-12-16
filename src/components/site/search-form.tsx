import { propertyTypes } from "@/lib/properties";

export function SearchForm({ action, values = {}, bordered = false }: { action: string; values?: Record<string, string | undefined>; bordered?: boolean }) {
  return (
    <form action={action} method="get" role="search" aria-label="Buscar imóveis" className={`grid gap-3 rounded-2xl bg-white p-4 text-stone-900 ${bordered ? "border border-black/15 shadow-sm" : "shadow-xl"} md:grid-cols-[1fr_1fr_1.2fr_1fr_auto]`}>
      <div>
        <label htmlFor="finalidade" className="mb-1 block text-sm font-medium">Quero</label>
        <select id="finalidade" name="finalidade" defaultValue={values.finalidade ?? ""} className="field">
          <option value="">Comprar ou alugar</option>
          <option value="sale">Comprar</option>
          <option value="rent">Alugar</option>
        </select>
      </div>
      <div>
        <label htmlFor="tipo" className="mb-1 block text-sm font-medium">Tipo</label>
        <select id="tipo" name="tipo" defaultValue={values.tipo ?? ""} className="field">
          <option value="">Todos</option>
          {Object.entries(propertyTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="local" className="mb-1 block text-sm font-medium">Cidade ou bairro</label>
        <input id="local" name="local" defaultValue={values.local ?? ""} className="field" placeholder="Ex.: Centro" />
      </div>
      <div>
        <label htmlFor="quartos" className="mb-1 block text-sm font-medium">Quartos</label>
        <select id="quartos" name="quartos" defaultValue={values.quartos ?? ""} className="field">
          <option value="">Qualquer</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
      </div>
      <div className="flex items-end"><button type="submit" className="w-full rounded-full bg-[var(--sa)] text-[var(--sa-fg)] px-7 py-3 font-semibold  md:w-auto">Buscar</button></div>
    </form>
  );
}
