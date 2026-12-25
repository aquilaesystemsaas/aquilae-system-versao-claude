"use client";
import { useEffect } from "react";
import { Empty } from "@/components/ui/page";

/** Algo falhou nesta tela: o resto do painel continua no lugar e dá para tentar de novo. */
export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="narrow pt-6"><Empty title="Esta tela não carregou" text="Confira a internet e tente de novo. Nada do que você salvou se perdeu."><button type="button" className="btn btn-gold" onClick={reset}>Tentar de novo</button></Empty></div>;
}
