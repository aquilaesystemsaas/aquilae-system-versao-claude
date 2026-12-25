"use client";
import { useRef, useState } from "react";

export type DayStep = { time: string; title: string; text: string; shot: string };

/** Foto de uma tela do produto, na versão clara ou escura conforme o tema da página. */
export function Shot({ name, alt, on, eager = false }: { name: string; alt: string; on?: boolean; eager?: boolean }) {
  /* eslint-disable @next/next/no-img-element */
  return <>{(["light", "dark"] as const).map((t) => <img key={t} src={`/telas/${name}-${t}.webp`} width={640} height={1385} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={t === "light" ? "on-light" : "on-dark"} data-on={on ? "" : undefined} aria-hidden={on === false ? true : undefined} />)}</>;
}

/** Um dia de trabalho com a Aquilae. No computador, cada hora troca a tela ao lado; no celular, as horas deslizam. */
export function DayTour({ steps }: { steps: DayStep[] }) {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (k: number) => { const n = (k + steps.length) % steps.length; setI(n); tabs.current[n]?.focus(); };
  return (
    <>
      <div className="hidden items-center gap-16 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] xl:gap-28">
        <div className="day" role="tablist" aria-label="Um dia de trabalho" aria-orientation="vertical" onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); pick(i + 1); } if (e.key === "ArrowUp") { e.preventDefault(); pick(i - 1); } }}>
          {steps.map((s, k) => <button key={s.time} ref={(e) => { tabs.current[k] = e; }} type="button" role="tab" id={`dia-${k}`} aria-selected={k === i} aria-controls="dia-tela" tabIndex={k === i ? 0 : -1} onClick={() => setI(k)} onMouseEnter={() => setI(k)}><time>{s.time}</time><span className="block"><h3>{s.title}</h3><p>{s.text}</p></span></button>)}
        </div>
        <div id="dia-tela" role="tabpanel" aria-labelledby={`dia-${i}`} className="phone"><div className="shots">{steps.map((s, k) => <Shot key={s.shot} name={s.shot} alt={`Tela da Aquilae: ${s.title}`} on={k === i} />)}</div></div>
      </div>
      <ol data-autoscroll tabIndex={0} aria-label="Um dia de trabalho" className="snap-row edge !gap-4 lg:hidden [&>li]:!flex-[0_0_17.5rem]">
        {steps.map((s) => (
          <li key={s.time}>
            <p className="now !mr-[-1rem] !h-8 !grid-cols-[3rem_minmax(0,1fr)]" aria-hidden="true"><span className="!text-[0.9375rem]">{s.time}</span><i /></p>
            <div className="mt-2.5 aspect-[10/12.4] overflow-hidden rounded-[1.375rem] bg-alt shadow-[0_0_0_1px_var(--c-line2)] [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:object-top"><Shot name={s.shot} alt={`Tela da Aquilae: ${s.title}`} /></div>
            <h3 className="mt-4 text-[1.1875rem] font-semibold leading-6 tracking-[-0.024em]"><span className="sr-only">{s.time}, </span>{s.title}</h3>
            <p className="mt-1 text-[0.9375rem] leading-6 text-tx2">{s.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
