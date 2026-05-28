import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminPlayersKey,
  adminTeamsKey,
  createPlayer,
  deletePlayer,
  getAdminPlayers,
  getAdminTeams,
  updatePlayer,
  type AdminPlayer,
} from "@/lib/api/admin-league";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/admin/jugadores")({
  component: Jugadores,
});

type FormState = {
  team_id: string;
  name: string;
  number: string;
  position: string;
  photo_url: string;
};

const emptyForm: FormState = {
  team_id: "",
  name: "",
  number: "",
  position: "",
  photo_url: "",
};

function Jugadores() {
  const { league, loading: leagueLoading } = useAdminLeague();
  const qc = useQueryClient();

  const teamsQuery = useQuery({
    queryKey: adminTeamsKey(league?.id ?? "none"),
    queryFn: () => getAdminTeams(league!.id),
    enabled: !!league,
  });

  const playersQuery = useQuery({
    queryKey: adminPlayersKey(league?.id ?? "none"),
    queryFn: () => getAdminPlayers(league!.id),
    enabled: !!league,
  });

  const [filterTeam, setFilterTeam] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPlayer | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [toDelete, setToDelete] = useState<AdminPlayer | null>(null);

  const teams = teamsQuery.data ?? [];
  const players = playersQuery.data ?? [];
  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const filtered = useMemo(
    () => (filterTeam === "all" ? players : players.filter((p) => p.team_id === filterTeam)),
    [players, filterTeam],
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, team_id: teams[0]?.id ?? "" });
    setDialogOpen(true);
  };

  const openEdit = (p: AdminPlayer) => {
    setEditing(p);
    setForm({
      team_id: p.team_id,
      name: p.name,
      number: p.number != null ? String(p.number) : "",
      position: p.position ?? "",
      photo_url: p.photo_url ?? "",
    });
    setDialogOpen(true);
  };

  const invalidate = () => {
    if (league) {
      qc.invalidateQueries({ queryKey: adminPlayersKey(league.id) });
    }
    qc.invalidateQueries({ queryKey: ["league-scorers"] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!league) throw new Error("No tienes una liga asignada.");
      const name = form.name.trim();
      if (!name) throw new Error("El nombre es obligatorio.");
      if (!form.team_id) throw new Error("Selecciona un equipo.");
      // Validar que el equipo pertenece a esta liga.
      if (!teamMap.has(form.team_id)) throw new Error("Equipo inválido.");

      const number =
        form.number.trim() === "" ? null : Number.parseInt(form.number.trim(), 10);
      if (number != null && Number.isNaN(number)) throw new Error("Número inválido.");

      const payload = {
        name,
        team_id: form.team_id,
        number,
        position: form.position.trim() || null,
        photo_url: form.photo_url.trim() || null,
      };

      if (editing) return updatePlayer(editing.id, payload);
      return createPlayer(payload);
    },
    onSuccess: () => {
      toast.success(editing ? "Jugador actualizado" : "Jugador creado");
      setDialogOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePlayer(id),
    onSuccess: () => {
      toast.success("Jugador eliminado");
      setToDelete(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const loading = leagueLoading || playersQuery.isLoading || teamsQuery.isLoading;
  const noTeams = !!league && !teamsQuery.isLoading && teams.length === 0;

  return (
    <>
      <AdminTopbar title="Jugadores" />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
          <div>
            <h2 className="font-display text-2xl font-semibold">Jugadores</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {loading
                ? "Cargando…"
                : `${filtered.length} jugador${filtered.length === 1 ? "" : "es"}.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {teams.length > 0 && (
              <Select value={filterTeam} onValueChange={setFilterTeam}>
                <SelectTrigger className="h-9 w-44">
                  <SelectValue placeholder="Filtrar equipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los equipos</SelectItem>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <button
              onClick={openCreate}
              disabled={!league || noTeams}
              title={noTeams ? "Crea primero un equipo" : undefined}
              className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              + Nuevo jugador
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              Cargando jugadores…
            </div>
          ) : playersQuery.error ? (
            <div className="p-8 text-sm text-destructive text-center">
              Error al cargar jugadores.
            </div>
          ) : !league ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              No tienes una liga asignada.
            </div>
          ) : noTeams ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              Crea un equipo antes de registrar jugadores.
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              Aún no hay jugadores.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-surface-elevated/50">
                  <th className="text-left font-medium py-3 px-4">Jugador</th>
                  <th className="text-left font-medium py-3 px-4">Equipo</th>
                  <th className="text-left font-medium py-3 px-4 w-20">#</th>
                  <th className="text-left font-medium py-3 px-4">Posición</th>
                  <th className="text-right font-medium py-3 px-4 w-32"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const team = teamMap.get(p.team_id);
                  return (
                    <tr
                      key={p.id}
                      className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/40"
                    >
                      <td className="py-3 px-4 font-medium">{p.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{team?.name ?? "—"}</td>
                      <td className="py-3 px-4 text-muted-foreground tabular">
                        {p.number ?? "—"}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{p.position ?? "—"}</td>
                      <td className="py-3 px-4 text-right space-x-3">
                        <button
                          onClick={() => openEdit(p)}
                          className="text-xs text-muted-foreground hover:text-primary"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setToDelete(p)}
                          className="text-xs text-muted-foreground hover:text-destructive"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar jugador" : "Nuevo jugador"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="team">Equipo *</Label>
              <Select
                value={form.team_id}
                onValueChange={(v) => setForm({ ...form, team_id: v })}
              >
                <SelectTrigger id="team">
                  <SelectValue placeholder="Selecciona equipo" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                maxLength={80}
                autoFocus
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="number">Número</Label>
                <Input
                  id="number"
                  type="number"
                  min={0}
                  max={999}
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="position">Posición</Label>
                <Input
                  id="position"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  maxLength={40}
                  placeholder="POR / DEF / MED / DEL"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="photo_url">Foto URL</Label>
              <Input
                id="photo_url"
                type="url"
                value={form.photo_url}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                maxLength={500}
                placeholder="https://…"
              />
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="text-sm px-4 py-2 rounded-lg border border-border hover:bg-surface-elevated/60"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {saveMutation.isPending ? "Guardando…" : "Guardar"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar jugador?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará <strong>{toDelete?.name}</strong>. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (toDelete) deleteMutation.mutate(toDelete.id);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
