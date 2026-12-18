"use client";
import Link from "next/link";
import { useState } from "react";
import { formatBRL } from "@/lib/utils";

export type Plan = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  trial_days: number;
  features: string[];
};

export function PlansGrid({ plans }: { plans: Plan[] }) {
  const [yearly, setYearly] = useState(false);
  const highlight = plans.length >= 3 ? 1 : -1;

  if (plans.length === 0) {
    return <p className="text-center text-muted">Os planos serão divulgados em breve.</p>;
  }

  return (
    <div>
      <div className="mx-auto mb-6 flex w-fit md:mb-10 rounded-full border border-line bg-white p-1 text-sm" role="group" aria-label="Período de cobrança">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}
          className={`rounded-full px-5 py-2 font-medium transition-colors ${!yearly ? "bg-gold text-ink" : "text-muted"}`}>Mensal</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}
          className={`rounded-full px-5 py-2 font-medium transition-colors ${yearly ? "bg-gold text-ink" : "text-muted"}`}>Anual</button>
      </div>
      <div data-autoscroll className="snap-row md:grid md:grid-cols-3 md:gap-6">
        {plans.map((p, i) => {
          const dark = i === highlight;
          const price = yearly ? p.price_yearly / 12 : p.price_monthly;
          return (
            <article key={p.id}
              className={`flex flex-col rounded-3xl p-5 md:p-8 ${dark ? "zone-dark bg-ink text-paper ring-1 ring-gold/60 md:-my-4 md:py-12" : "border border-line bg-white"}`}>
              <h3 className="font-display text-2xl md:text-3xl">{p.name}</h3>
              {p.description && <p className={`mt-1 text-sm ${dark ? "text-paper/70" : "text-muted"}`}>{p.description}</p>}
              <p className="mt-4 flex items-baseline gap-1 md:mt-6">
                <span className="font-display text-4xl md:text-5xl">{formatBRL(price)}</span>
                <span className={`text-sm ${dark ? "text-paper/60" : "text-muted"}`}>/mês</span>
              </p>
              <p className={`mt-1 min-h-5 text-xs ${dark ? "text-gold-light" : "text-gold"}`}>
                {yearly ? `Cobrado ${formatBRL(p.price_yearly)} por ano` : ""}
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm md:mt-6 md:space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <svg width="18" height="18" viewBox="0 0 18 18" className="mt-0.5 shrink-0 text-gold" fill="none" aria-hidden="true">
                      <path d="m4 9.5 3.2 3L14 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/cadastro?plano=${p.code}&periodo=${yearly ? "anual" : "mensal"}`}
                className={`btn mt-6 md:mt-8 ${dark ? "btn-gold" : "btn-dark"}`}>
                Escolher plano
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
