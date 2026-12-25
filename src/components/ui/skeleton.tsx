/** Desenhos de espera: cada tela mostra a própria forma enquanto os dados chegam. */
const B = ({ c }: { c: string }) => <span className={`sk ${c}`} />;
const Wrap = ({ children }: { children: React.ReactNode }) => <div role="status" aria-busy="true"><span className="sr-only">Carregando</span><div aria-hidden="true">{children}</div></div>;
const Head = ({ w = "w-40" }: { w?: string }) => <div className="ph"><div className="ph-row"><B c={`h-9 ${w} lg:h-8`} /></div></div>;
const Row = () => <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_2.75rem] items-center gap-3.5 py-3"><B c="h-[3.25rem] !rounded-[0.875rem]" /><span className="space-y-2"><B c="h-4 w-1/2" /><B c="h-3.5 w-4/5" /></span><B c="h-11 !rounded-[0.875rem]" /></div>;

export function ListSkeleton({ rows = 6, tabs = false }: { rows?: number; tabs?: boolean }) {
  return <Wrap><Head />{tabs && <div className="mb-4 flex gap-3 border-b border-hair pb-4">{[0, 1, 2, 3, 4].map((i) => <B key={i} c="h-11 flex-1" />)}</div>}{Array.from({ length: rows }, (_, i) => <Row key={i} />)}</Wrap>;
}
export function HomeSkeleton() {
  return (
    <Wrap>
      <div className="hidden lg:block"><Head w="w-72" /></div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:gap-5">
        <div><div className="win"><span className="absolute inset-0 bg-[color:var(--c-deep)]" /></div><div className="win-bar lg:hidden"><B c="!rounded-[0.8125rem]" /><i /><i /></div></div>
        <div className="mt-6 lg:mt-0 lg:panel lg:p-5"><B c="mb-3 h-6 w-40" />{[0, 1, 2].map((i) => <Row key={i} />)}</div>
      </div>
      <B c="mt-8 h-52 !rounded-3xl lg:mt-5 lg:h-40" />
    </Wrap>
  );
}
export function GridSkeleton() {
  return <Wrap><Head />{<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i}><B c="h-44 !rounded-3xl" /><B c="mt-3 h-4 w-3/5" /><B c="mt-2 h-3.5 w-2/5" /></div>)}</div>}</Wrap>;
}
export function AgendaSkeleton() {
  return <Wrap><Head /><div className="mb-5 flex gap-2 border-b border-hair pb-4">{[0, 1, 2, 3, 4, 5, 6].map((i) => <B key={i} c="h-[4.625rem] flex-1 !rounded-2xl" />)}</div>{[0, 1, 2].map((i) => <div key={i} className="grid grid-cols-[3.375rem_minmax(0,1fr)_3rem] items-center gap-3 py-3"><B c="h-4 w-10" /><span className="space-y-2"><B c="h-4 w-3/5" /><B c="h-3.5 w-2/5" /></span><B c="h-12" /></div>)}</Wrap>;
}
export function FormSkeleton() {
  return <Wrap><Head w="w-56" /><div className="narrow space-y-4">{[0, 1, 2, 3, 4].map((i) => <div key={i}><B c="mb-2 h-3.5 w-24" /><B c="h-[3.125rem] !rounded-[0.875rem]" /></div>)}</div></Wrap>;
}
export function FileSkeleton() {
  return <Wrap><Head w="w-52" /><B c="h-52 !rounded-3xl" />{[0, 1, 2].map((i) => <Row key={i} />)}</Wrap>;
}
