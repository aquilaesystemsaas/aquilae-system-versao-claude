"use client";
import { useEffect, useState } from "react";
import { BuildingIcon } from "./icons";

/** Liga ou para o fundo neste aparelho. A escolha é lida antes de a página ser desenhada, no layout raiz. */
export function MotionSwitch() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(document.documentElement.dataset.fundo !== "parado"), []);
  const change = () => {
    const next = !on, root = document.documentElement;
    setOn(next);
    if (next) delete root.dataset.fundo; else root.dataset.fundo = "parado";
    try { if (next) localStorage.removeItem("fundo"); else localStorage.setItem("fundo", "parado"); } catch { /* sem armazenamento: vale só nesta visita */ }
  };
  return (
    <div className="set-r">
      <BuildingIcon size={22} />
      <span><strong>Fundo em movimento</strong><small>A cidade passando atrás das telas</small></span>
      <button type="button" role="switch" aria-checked={on} aria-label="Fundo em movimento" className="switch" onClick={change}><span /></button>
    </div>
  );
}
