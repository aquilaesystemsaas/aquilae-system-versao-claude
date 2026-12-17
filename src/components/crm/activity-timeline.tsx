import { activityTypes, fmtDateTime, systemActivityLabels } from "@/lib/crm";

export type TimelineItem = { id: string; type: string; subject: string | null; content: string | null; occurred_at: string };

const label = (t: string) => (activityTypes as Record<string, string>)[t] ?? systemActivityLabels[t] ?? "Registro";

export function ActivityTimeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) return <p className="text-sm text-muted">Nada registrado ainda. Anote ligações, conversas e combinados para não perder o fio.</p>;
  return (
    <ol className="space-y-3">
      {items.map((a) => {
        const auto = a.type === "stage_change" || a.type === "system";
        return (
          <li key={a.id} className="flex gap-3">
            <span aria-hidden="true" className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${auto ? "bg-line" : "bg-gold"}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-semibold">{label(a.type)}</span>
                <span className="text-muted"> · {fmtDateTime(a.occurred_at)}</span>
              </p>
              {a.subject && <p className={`text-sm ${auto ? "text-muted" : ""}`}>{a.subject}</p>}
              {a.content && <p className="mt-1 whitespace-pre-line rounded-lg bg-paper p-2.5 text-sm">{a.content}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
