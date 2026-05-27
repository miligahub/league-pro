import { createFileRoute } from "@tanstack/react-router";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { teams } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/equipos")({
  component: Equipos,
});

function Equipos() {
  return (
    <>
      <AdminTopbar title="Equipos" />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">Equipos</h2>
            <p className="text-sm text-muted-foreground mt-1">{teams.length} equipos inscritos en la temporada.</p>
          </div>
          <button className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition">
            + Nuevo equipo
          </button>
        </div>
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-surface-elevated/50">
                <th className="text-left font-medium py-3 px-4">Equipo</th>
                <th className="text-left font-medium py-3 px-4">Abreviación</th>
                <th className="text-left font-medium py-3 px-4">Jugadores</th>
                <th className="text-right font-medium py-3 px-4 w-20"></th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => (
                <tr key={t.id} className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-md ring-1 ring-border flex items-center justify-center font-display font-semibold text-xs"
                        style={{ background: `color-mix(in oklab, ${t.color} 18%, var(--surface))`, color: t.color }}>
                        {t.short}
                      </div>
                      <span className="font-medium">{t.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground tabular">{t.short}</td>
                  <td className="py-3 px-4 text-muted-foreground tabular">22</td>
                  <td className="py-3 px-4 text-right"><button className="text-xs text-muted-foreground hover:text-primary">Editar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
