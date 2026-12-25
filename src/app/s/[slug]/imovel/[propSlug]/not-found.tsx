import Link from "next/link";

export default function PropertyNotFound() {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="text-[2rem] leading-[2.375rem]">Este imóvel saiu do site</h1>
      <p className="mt-3 text-tx2">Ele pode ter sido vendido ou alugado. Veja o que está disponível agora.</p>
      <Link href="../imoveis" className="btn st-btn mt-7">Ver imóveis</Link>
    </div>
  );
}
