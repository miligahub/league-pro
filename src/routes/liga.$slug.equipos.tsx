import { createFileRoute } from "@tanstack/react-router";
import { teams } from "@/lib/mock-data";

export const Route = createFileRoute("/liga/$slug/equipos")({
  component: Equipos,
});

function Equipos() {
  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Equipos</h2>
      <p className="text-sm text-muted-foreground mb-6">{teams.length} equipos en la temporada.</p>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {teams.map((t) => (
          <div key={t.id} className="rounded-xl border border-border bg-card p-4 hover:bg-surface-elevated hover:border-border-strong transition">
            <div
              className="h-14 w-14 rounded-lg flex items-center justify-center font-display font-bold text-lg ring-1 ring-border"
              style={{ background: `color-mix(in oklab, ${t.color} 18%, var(--surface))`, color: t.color }}
            >
              {t.short}
            </div>
            <div className="mt-3 font-medium">{t.name}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Plantilla 22 jugadores</div>
          </div>
        ))}
      </div>
    </div>
  );
}
