import type { Scorer } from "@/lib/mock-data";
import { TeamBadge } from "./TeamBadge";

export function ScorersList({ limit, scorers: scorersInput }: { limit?: number; scorers: Scorer[] }) {
  const rows = [...scorersInput].sort((a, b) => b.goals - a.goals).slice(0, limit);

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
        Aún no hay goleadores registrados.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
      {rows.map((s, i) => (
        <div key={s.id} className="flex items-center gap-3 px-4 py-3">
          <span className="w-5 text-center text-sm text-muted-foreground tabular">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{s.name}</div>
            <div className="mt-0.5"><TeamBadge team={s.team} size="sm" /></div>
          </div>
          <div className="text-right tabular">
            <div className="font-display font-semibold text-primary">{s.goals}</div>
            <div className="text-[10px] uppercase text-muted-foreground tracking-wider">goles</div>
          </div>
        </div>
      ))}
    </div>
  );
}
