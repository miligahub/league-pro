import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { leagueBundleQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/equipos/")({
  component: Equipos,
});

function Equipos() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));
  const teams = data?.teams ?? [];

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Equipos</h2>
      <p className="text-sm text-muted-foreground mb-6">
        {isLoading ? "Cargando equipos..." : `${teams.length} equipos en la temporada.`}
      </p>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : !teams.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
          No hay equipos registrados todavía.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {teams.map((t) => (
            <Link
              key={t.id}
              to="/liga/$slug/equipos/$teamId"
              params={{ slug, teamId: t.id }}
              className="rounded-xl border border-border bg-card p-4 hover:bg-surface-elevated hover:border-border-strong transition block focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <div
                className="h-14 w-14 rounded-lg flex items-center justify-center font-display font-bold text-lg ring-1 ring-border"
                style={{ background: `color-mix(in oklab, ${t.color} 18%, var(--surface))`, color: t.color }}
              >
                {t.short}
              </div>
              <div className="mt-3 font-medium">{t.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Ver detalle →</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
