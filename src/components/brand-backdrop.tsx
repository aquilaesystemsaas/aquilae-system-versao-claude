import { useId } from "react";

/**
 * Fundo da marca: placas em camadas, linhas douradas curvas nos cantos e a águia em marca d'água.
 * Só decoração (aria-hidden). As cores vêm de variáveis do tema, então claro e escuro mudam junto.
 * `wide` abre a curva do topo para passar por fora da logo nas páginas com cabeçalho.
 * `glint` faz um brilho correr pela linha dourada de tempos em tempos: use nas telas de entrada, que não têm a cidade.
 * Use dentro de um elemento com `relative isolate overflow-hidden`.
 */
export function BrandBackdrop({ mark = "top", corners = "both", wide = false, glint = false }: { mark?: "top" | "center" | "bottom" | "none"; corners?: "both" | "top" | "bottom"; wide?: boolean; glint?: boolean }) {
  // identificador próprio: a página pode ter mais de um fundo
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <div className={wide ? "bb bb-wide" : "bb"} aria-hidden="true">
      <div className="bb-glow" />
      {mark !== "none" && <div className={`bb-mark bb-mark-${mark}`} />}
      {corners !== "bottom" && (
        <svg className="bb-tl" viewBox="0 0 460 332" fill="none">
          <defs>
            <linearGradient id={`${id}p1`} x1="60" y1="20" x2="330" y2="250" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--c-plate)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--c-plate)" />
            </linearGradient>
            <linearGradient id={`${id}g1`} x1="0" y1="200" x2="325" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--c-goldline)" stopOpacity="0.35" /><stop offset="0.6" stopColor="var(--c-goldline)" /><stop offset="1" stopColor="var(--c-goldline)" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <path d="M0 0H462L334 180Q314 212 276 226L0 332Z" fill={`url(#${id}p1)`} />
          <path d="M0 0H325L240 112Q219 143 184 152L0 200Z" fill="var(--c-plate)" fillOpacity="0.55" />
          <path className="bb-line" pathLength="1" d="M0 200L184 152Q219 143 240 112L325 0" stroke={`url(#${id}g1)`} />
          {glint && <path className="bb-run" pathLength="1" d="M0 200L184 152Q219 143 240 112L325 0" />}
        </svg>
      )}
      {corners !== "top" && (
        <svg className="bb-br" viewBox="-90 0 410 372" fill="none">
          <defs>
            <linearGradient id={`${id}p2`} x1="60" y1="120" x2="260" y2="360" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--c-plate)" stopOpacity="0.15" /><stop offset="0.4" stopColor="var(--c-plate)" /><stop offset="1" stopColor="var(--c-plate)" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={`${id}g2`} x1="60" y1="372" x2="320" y2="108" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--c-goldline)" stopOpacity="0" /><stop offset="0.5" stopColor="var(--c-goldline)" stopOpacity="0.12" /><stop offset="0.72" stopColor="var(--c-goldline)" /><stop offset="1" stopColor="var(--c-goldline)" />
            </linearGradient>
          </defs>
          <path d="M320 0Q150 74 76 138Q24 184 -84 372H320Z" fill={`url(#${id}p2)`} />
          <path d="M66 372L186 190Q211 152 250 134L320 108V372Z" fill="var(--c-plate)" fillOpacity="0.55" />
          <path className="bb-line" pathLength="1" d="M66 372L186 190Q211 152 250 134L320 108" stroke={`url(#${id}g2)`} />
          {glint && <path className="bb-run bb-run-2" pathLength="1" d="M66 372L186 190Q211 152 250 134L320 108" />}
        </svg>
      )}
    </div>
  );
}
