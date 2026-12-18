/** Aparece na hora ao trocar de aba, enquanto os dados da tela chegam do banco. */
export default function Loading() {
  const bar = "rounded-xl bg-slate-100 motion-safe:animate-pulse";
  return (
    <div className="mx-auto max-w-5xl" role="status" aria-busy="true">
      <span className="sr-only">Carregando...</span>
      <div aria-hidden="true">
        <div className={`${bar} h-9 w-48`} />
        <div className={`${bar} mt-3 h-4 w-72 max-w-full`} />
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`${bar} h-24`} />)}
        </div>
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className={`${bar} h-28`} />)}
        </div>
      </div>
    </div>
  );
}
