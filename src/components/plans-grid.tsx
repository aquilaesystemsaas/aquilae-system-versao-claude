"use client";
import Link from "next/link";
import { useState } from "react";
import { formatBRLTile } from "@/lib/utils";
import { CheckIcon } from "./icons";

export type Plan = { id: string; code: string; name: string; description: string | null; price_monthly: number; price_yearly: number; trial_days: number; features: string[] };

export function PlansGrid({ plans }: { plans: Plan[] }) {
  const [yearly, setYearly] = useState(false);
  const main = plans.length >= 3 ? 1 : -1;
  if (plans.length === 0) return <p className="text-center text-tx2">Os planos serão divulgados em breve.</p>;
  const saves = Math.max(0, ...plans.map((p) => (p.price_monthly > 0 ? Math.round(12 - p.price_yearly / p.price_monthly) : 0)));
  return (
    <div>
      <div className="seg mx-auto max-w-[19rem] md:mb-10" role="group" aria-label="Como pagar">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Por mês</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Por ano</button>
      </div>
      <p className="mb-6 mt-3 min-h-6 text-center text-[0.9375rem] text-tx2 md:hidden">{yearly && saves > 0 ? `No plano por ano, você paga ${12 - saves} meses.` : ""}</p>
      <div data-autoscroll className="snap-row md:grid md:grid-cols-3 md:items-stretch md:gap-5">
        {plans.map((p, i) => {
          const dark = i === main, soft = dark ? "text-[#AEBAC9]" : "text-tx2";
          return (
            <article key={p.id} className={`flex flex-col rounded-[1.75rem] p-6 md:p-8 ${dark ? "bg-[#131D29] text-[#EDF1F7] shadow-[0_0_0_1px_rgba(163,187,219,.2),0_30px_60px_-30px_rgba(8,14,22,.8)]" : "bg-card shadow-[0_0_0_1px_var(--c-line)]"}`}>
              <h3 className="text-[1.5rem] font-semibold leading-8 tracking-[-0.03em]">{p.name}</h3>
              {p.description && <p className={`text-[0.9375rem] ${soft}`}>{p.description}</p>}
              <p className="mt-5 flex items-baseline gap-1.5"><span className="num text-[2.5rem] font-medium leading-[2.875rem] tracking-[-0.05em]">{formatBRLTile(yearly ? p.price_yearly : p.price_monthly)}</span><span className={soft}>{yearly ? "por ano" : "por mês"}</span></p>
              <p className={`mt-0.5 min-h-6 text-[0.9375rem] ${soft}`}>{yearly && p.price_yearly > 0 ? `Dá ${formatBRLTile(Math.round((p.price_yearly / 12) * 100) / 100)} por mês` : ""}</p>
              <ul className="mt-4 flex-1 space-y-2.5">{p.features.map((f) => <li key={f} className="flex items-start gap-3"><CheckIcon size={20} strokeWidth={2.2} className={`mt-0.5 flex-none ${dark ? "text-[#D3C08F]" : "text-[color:var(--c-goldline)]"}`} />{f}</li>)}</ul>
              <Link href={`/cadastro?plano=${p.code}&periodo=${yearly ? "anual" : "mensal"}`} className={`btn mt-7 ${dark ? "btn-gold" : "btn-line"}`}>Escolher {p.name}</Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
