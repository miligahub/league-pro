import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminTournamentsKey,
  getAdminTournaments,
  updateTournament,
  type AdminTournament,
} from "@/lib/api/admin-league";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/torneos")({
  component: Torneos,
});

function Torneos() {
  const { league, loading } = useAdminLeague();
  const qc = useQueryClient();

  const tournamentsQ = useQuery({
    queryKey: adminTournamentsKey(league?.id ?? "none"),
    queryFn: () => getAdminTournaments(league!.id),
    enabled: !!league,
  });

  const [editing, setEditing] = useState<AdminTournament | null>(null);
  const [name, setName] = useState("");
  const [season, setSeason] = useState("");
  const [playoff, setPlayoff] = useState(4);
  const [relegation, setRelegation] = useState(0);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setSeason(editing.season ?? "");
      setPlayoff(editing.playoff_slots ?? 4);
      setRelegation(editing.relegation_slots ?? 0);
    }
  }, [editing]);

  const mutation = useMutation({
    mutationFn: () =>
      updateTournament(editing!.id, {
        name: name.trim(),
        season: season.trim() || null,
        playoff_slots: Math.max(0, playoff),
        relegation_slots: Math.max(0, relegation),
      }),
    onSuccess: () => {
      toast.success("Torneo actualizado");
      qc.invalidateQueries({ queryKey: adminTournamentsKey(league!.id) });
      qc.invalidateQueries({ queryKey: ["league-bundle"] });
      setEditing(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <AdminTopbar title="Torneos" />
      <main className="p-4 md:p-6">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold">Torneos</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configura cuántos equipos clasifican a liguilla y cuántos descienden.
          </p>
        </div>

        {loading || tournamentsQ.isLoading ? (
          <div className="text-sm text-muted-foreground">Cargando…</div>
        ) : !tournamentsQ.data?.length ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center text-sm text-muted-foreground">
            Aún no hay torneos en esta liga.
          </div>
        ) : (
          <div className="grid gap-3">
            {tournamentsQ.data.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-display font-semibold">
                    {t.name}{" "}
                    {t.active && (
                      <span className="ml-2 text-[10px] uppercase tracking-wider text-primary">
                        Activo
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {t.season ?? "Sin temporada"} · Liguilla: {t.playoff_slots} · Descenso:{" "}
                    {t.relegation_slots}
                  </div>
                </div>
                <button
                  onClick={() => setEditing(t)}
                  className="text-sm font-medium px-3 py-1.5 rounded-lg border border-border hover:bg-surface-elevated transition"
                >
                  Editar
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar torneo</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Nombre</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Temporada</Label>
              <Input value={season} onChange={(e) => setSeason(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Equipos a liguilla</Label>
                <Input
                  type="number"
                  min={0}
                  value={playoff}
                  onChange={(e) => setPlayoff(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <Label>Equipos que descienden</Label>
                <Input
                  type="number"
                  min={0}
                  value={relegation}
                  onChange={(e) => setRelegation(Number(e.target.value) || 0)}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Si la suma supera al total de equipos, la zona de descenso se ajusta automáticamente
              para no traslaparse con la liguilla.
            </p>
          </div>
          <DialogFooter>
            <button
              onClick={() => setEditing(null)}
              className="text-sm px-3 py-1.5 rounded-lg border border-border"
            >
              Cancelar
            </button>
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !name.trim()}
              className="text-sm font-medium px-3 py-1.5 rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
            >
              {mutation.isPending ? "Guardando…" : "Guardar"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
