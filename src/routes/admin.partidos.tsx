import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminActiveTournamentKey,
  adminMatchesKey,
  adminTeamsKey,
  createMatch,
  deleteMatch,
  getAdminActiveTournament,
  getAdminMatches,
  getAdminTeams,
  updateMatch,
  type AdminMatch,
  type AdminTeam,
  type MatchStatus,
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

export const Route = createFileRoute("/admin/partidos")({
  component: Partidos,
});

const STATUSES: { value: MatchStatus; label: string }[] = [
  { value: "scheduled", label: "Programado" },
  { value: "live", label: "En vivo" },
  { value: "finished", label: "Finalizado" },
  { value: "postponed", label: "Pospuesto" },
];

type FormState = {
  jornada: string;
  home_team_id: string;
  away_team_id: string;
  match_date: string; // datetime-local value
  venue: string;
  status: MatchStatus;
  home_score: string;
  away_score: string;
};

const emptyForm: FormState = {
  jornada: "",
  home_team_id: "",
  away_team_id: "",
  match_date: "",
  venue: "",
  status: "scheduled",
  home_score: "0",
  away_score: "0",
};

// Convert ISO -> "YYYY-MM-DDTHH:mm" in local time for datetime-local input.
function isoToLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localInputToIso(local: string): string {
  // datetime-local has no timezone; new Date(local) treats it as local time.
  return new Date(local).toISOString();
}

function Partidos() {
  const { league, loading: leagueLoading } = useAdminLeague();
  const qc = useQueryClient();

  const tournamentQuery = useQuery({
    queryKey: adminActiveTournamentKey(league?.id ?? "none"),
    queryFn: () => getAdminActiveTournament(league!.id),
    enabled: !!league,
  });
  const tournament = tournamentQuery.data ?? null;

  const teamsQuery = useQuery({
    queryKey: adminTeamsKey(league?.id ?? "none"),
    queryFn: () => getAdminTeams(league!.id),
    enabled: !!league,
  });
  const teams = teamsQuery.data ?? [];
  const teamById = useMemo(() => {
    const m = new Map<string, AdminTeam>();
    teams.forEach((t) => m.set(t.id, t));
    return m;
  }, [teams]);

  const matchesQuery = useQuery({
    queryKey: adminMatchesKey(tournament?.id ?? "none"),
    queryFn: () => getAdminMatches(tournament!.id),
    enabled: !!tournament,
  });
  const matches = matchesQuery.data ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMatch | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [toDelete, setToDelete] = useState<AdminMatch | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (m: AdminMatch) => {
    setEditing(m);
    setForm({
      jornada: m.jornada != null ? String(m.jornada) : "",
      home_team_id: m.home_team_id ?? "",
      away_team_id: m.away_team_id ?? "",
      match_date: isoToLocalInput(m.match_date),
      venue: m.venue ?? "",
      status: m.status,
      home_score: String(m.home_score ?? 0),
      away_score: String(m.away_score ?? 0),
    });
    setDialogOpen(true);
  };

  const invalidate = () => {
    if (tournament) qc.invalidateQueries({ queryKey: adminMatchesKey(tournament.id) });
    qc.invalidateQueries({ queryKey: ["league-bundle"] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!tournament) throw new Error("No hay torneo activo.");
      if (!form.home_team_id) throw new Error("Selecciona equipo local.");
      if (!form.away_team_id) throw new Error("Selecciona equipo visitante.");
      if (form.home_team_id === form.away_team_id)
        throw new Error("El equipo local y visitante deben ser distintos.");
      if (!form.match_date) throw new Error("La fecha es obligatoria.");
      const home_score = Math.max(0, parseInt(form.home_score || "0", 10));
      const away_score = Math.max(0, parseInt(form.away_score || "0", 10));
      if (home_score < 0 || away_score < 0) throw new Error("Marcador inválido.");
      const jornada = form.jornada.trim() ? parseInt(form.jornada, 10) : null;
      const payload = {
        home_team_id: form.home_team_id,
        away_team_id: form.away_team_id,
        match_date: localInputToIso(form.match_date),
        status: form.status,
        home_score,
        away_score,
        jornada,
        venue: form.venue.trim() || null,
      };
      if (editing) return updateMatch(editing.id, payload);
      return createMatch({ tournament_id: tournament.id, ...payload });
    },
    onSuccess: () => {
      toast.success(editing ? "Partido actualizado" : "Partido creado");
      setDialogOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMatch(id),
    onSuccess: () => {
      toast.success("Partido eliminado");
      setToDelete(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const loading =
    leagueLoading || tournamentQuery.isLoading || teamsQuery.isLoading || matchesQuery.isLoading;

  const notEnoughTeams = !!league && !teamsQuery.isLoading && teams.length < 2;
  const noTournament = !!league && !tournamentQuery.isLoading && !tournament;
  const canCreate = !!tournament && teams.length >= 2;

  return (
    <>
      <AdminTopbar title="Partidos" />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">Partidos</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {tournament
                ? `${tournament.name}${tournament.season ? ` · ${tournament.season}` : ""}`
                : "Captura resultados y programa nuevos partidos."}
            </p>
          </div>
          <button
            onClick={openCreate}
            disabled={!canCreate}
            className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            + Nuevo partido
          </button>
        </div>

        {noTournament ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            No hay torneo activo para esta liga.
          </div>
        ) : notEnoughTeams ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            Necesitas al menos 2 equipos para crear un partido.
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {loading ? (
              <div className="p-8 text-sm text-muted-foreground text-center">Cargando…</div>
            ) : matchesQuery.error ? (
              <div className="p-8 text-sm text-destructive text-center">
                Error al cargar partidos.
              </div>
            ) : matches.length === 0 ? (
              <div className="p-8 text-sm text-muted-foreground text-center">
                Aún no hay partidos. Crea el primero.
              </div>
            ) : (
              matches.map((m) => {
                const home = m.home_team_id ? teamById.get(m.home_team_id) : null;
                const away = m.away_team_id ? teamById.get(m.away_team_id) : null;
                const finished = m.status === "finished";
                const live = m.status === "live";
                return (
                  <div
                    key={m.id}
                    className="grid grid-cols-[60px_1fr_auto_1fr_auto_auto] items-center gap-4 px-4 py-3 hover:bg-surface-elevated/40 transition"
                  >
                    <div className="text-xs text-muted-foreground tabular">
                      {m.jornada != null ? `J${m.jornada}` : "—"}
                    </div>
                    <div className="justify-self-end text-sm font-medium truncate">
                      {home?.name ?? "—"}
                    </div>
                    <div className="font-display font-semibold tabular min-w-[4rem] text-center">
                      {finished || live ? (
                        `${m.home_score} - ${m.away_score}`
                      ) : (
                        <span className="text-xs text-muted-foreground">vs</span>
                      )}
                    </div>
                    <div className="text-sm font-medium truncate">{away?.name ?? "—"}</div>
                    <span
                      className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full ${
                        finished
                          ? "bg-muted text-muted-foreground"
                          : live
                            ? "bg-primary/15 text-primary"
                            : m.status === "postponed"
                              ? "bg-destructive/15 text-destructive"
                              : "bg-surface-elevated text-muted-foreground"
                      }`}
                    >
                      {STATUSES.find((s) => s.value === m.status)?.label ?? m.status}
                    </span>
                    <div className="space-x-3 whitespace-nowrap">
                      <Link
                        to="/admin/partido/$id"
                        params={{ id: m.id }}
                        className="text-xs text-muted-foreground hover:text-primary"
                      >
                        Eventos
                      </Link>
                      <button
                        onClick={() => openEdit(m)}
                        className="text-xs text-muted-foreground hover:text-primary"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setToDelete(m)}
                        className="text-xs text-muted-foreground hover:text-destructive"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar partido" : "Nuevo partido"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jornada">Jornada</Label>
                <Input
                  id="jornada"
                  type="number"
                  min={1}
                  value={form.jornada}
                  onChange={(e) => setForm({ ...form, jornada: e.target.value })}
                  placeholder="1"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="status">Estado *</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm({ ...form, status: v as MatchStatus })}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="home_team">Equipo local *</Label>
                <Select
                  value={form.home_team_id}
                  onValueChange={(v) => setForm({ ...form, home_team_id: v })}
                >
                  <SelectTrigger id="home_team">
                    <SelectValue placeholder="Seleccionar" />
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
                <Label htmlFor="away_team">Equipo visitante *</Label>
                <Select
                  value={form.away_team_id}
                  onValueChange={(v) => setForm({ ...form, away_team_id: v })}
                >
                  <SelectTrigger id="away_team">
                    <SelectValue placeholder="Seleccionar" />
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
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="match_date">Fecha y hora *</Label>
              <Input
                id="match_date"
                type="datetime-local"
                value={form.match_date}
                onChange={(e) => setForm({ ...form, match_date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="venue">Cancha</Label>
              <Input
                id="venue"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                maxLength={120}
                placeholder="Ej: Cancha 1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="home_score">Goles local</Label>
                <Input
                  id="home_score"
                  type="number"
                  min={0}
                  value={form.home_score}
                  onChange={(e) => setForm({ ...form, home_score: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="away_score">Goles visitante</Label>
                <Input
                  id="away_score"
                  type="number"
                  min={0}
                  value={form.away_score}
                  onChange={(e) => setForm({ ...form, away_score: e.target.value })}
                />
              </div>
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
            <AlertDialogTitle>¿Eliminar partido?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. También se eliminarán sus eventos.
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
