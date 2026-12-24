import type { CSSProperties, ReactNode } from "react";

/**
 * Etiqueta de situação. O tom define a cor; o texto sempre diz a situação (a cor nunca é a única pista).
 * As cores se ajustam sozinhas ao modo claro e escuro (globals.css, .tag).
 */
export type Tone = "gold" | "blue" | "violet" | "amber" | "teal" | "green" | "red" | "gray";

export function Tag({ tone = "gray", color, children, className = "" }: { tone?: Tone; /** cor livre (etapas do funil) */ color?: string | null; children: ReactNode; className?: string }) {
  return (
    <span className={`tag tag-${tone} ${className}`} style={color ? ({ "--h": color } as CSSProperties) : undefined}>
      <span className="tag-dot" aria-hidden="true" />{children}
    </span>
  );
}
