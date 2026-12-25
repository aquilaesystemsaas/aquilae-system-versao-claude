import { Fragment, type CSSProperties } from "react";

/** A avenida aparece várias vezes na tela; cada número é uma repetição, de cima para baixo. */
const lanes = [-1, 0, 1, 2];

/**
 * A cidade da Aquilae: uma maquete vista de cima, passando devagar, com alguns imóveis em dourado.
 * No claro, a maquete branca e a sombra da águia. No escuro, as janelas acendem e os carros têm farol.
 * É só decoração (aria-hidden) e só muda posição e transparência, que o aparelho faz sem esforço.
 * Fica parada para quem pede menos movimento. `calm` deixa só o mapa andando, sem carros, águia nem janelas piscando: é a versão das telas de trabalho.
 * Use dentro de um elemento com `relative isolate overflow-hidden`; `veil` diz onde a cidade aparece mais.
 */
export function City({ veil, calm = false, className = "" }: { veil: "hero" | "auth" | "side" | "end" | "win" | "deep" | "page" | "top" | "foot"; calm?: boolean; className?: string }) {
  return (
    <div className={`city city-${veil} ${className}`} aria-hidden="true">
      <div className="city-mv">
        <i className="city-map" />{!calm && <><i className="city-lz" /><i className="city-lz city-lz2" /></>}
        {!calm && lanes.map((n) => <Fragment key={n}><i className="city-car" style={{ "--n": n } as CSSProperties} /><i className="city-car city-car2" style={{ "--n": n } as CSSProperties} /></Fragment>)}
      </div>
      {!calm && <i className="city-ag" />}
    </div>
  );
}
