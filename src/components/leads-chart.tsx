/** Leads por semana em barras douradas. Mesmo gráfico na tela inicial e em Relatórios. */
export type WeekCount = { week: string; count: number };

function lastWeeks(n: number) {
  const now = new Date();
  const dow = (now.getUTCDay() + 6) % 7; // segunda = 0
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - dow));
  return Array.from({ length: n }, (_, i) => new Date(monday.getTime() - (n - 1 - i) * 7 * 86400000).toISOString().slice(0, 10));
}

const short = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

export function LeadsChart({ data, weeks = 12, className = "h-44" }: { data: WeekCount[]; weeks?: number; className?: string }) {
  const by = new Map(data.map((w) => [w.week, w.count]));
  const rows = lastWeeks(weeks).map((w) => ({ label: short(w), value: by.get(w) ?? 0 }));
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className={`flex items-stretch gap-1.5 sm:gap-2.5 ${className}`} aria-label="Leads por semana">
      {rows.map((r, i) => {
        const current = i === rows.length - 1;
        const tip = `${current ? "Esta semana" : `Semana de ${r.label}`}: ${r.value} ${r.value === 1 ? "lead" : "leads"}`;
        return (
          <li key={r.label} tabIndex={0} aria-label={tip} className="chart-col">
            <span className="chart-tip" aria-hidden="true">{tip}</span>
            <span className="chart-track" aria-hidden="true">
              {r.value > 0 && <span className="chart-val">{r.value}</span>}
              <span className={r.value ? "chart-bar" : "chart-bar chart-zero"} style={{ height: r.value ? `calc((100% - 1.375rem) * ${Math.max(0.06, r.value / max).toFixed(3)})` : undefined, animationDelay: `${i * 35}ms` }} />
            </span>
            {/* no celular, uma data sim e outra não, para não encostar uma na outra */}
            <span aria-hidden="true" className={`chart-lab ${(rows.length - 1 - i) % 2 ? "max-sm:invisible" : ""}`}>{r.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
