import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminMatchEventsKey,
  adminMatchKey,
  adminMatchesKey,
  adminPlayersKey,
  adminTeamsKey,
  createMatchEvent,
  deleteMatchEvent,
  getAdminMatchById,
  getAdminPlayers,
  getAdminTeams,
  getMatchEvents,
  updateMatchEvent,
  type AdminMatchEvent,
  type AdminPlayer,
  type AdminTeam,
  type MatchEventType,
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

export const Route = createFileRoute("/admin/partido/$id")({
  component: AdminPartidoDetalle,
});

const TYPES: { value: MatchEventType; label: string; icon: string }[] = [
  { value: "goal", label: "Gol", icon: "⚽" },
  { value: "yellow_card", label: "Amarilla", icon: "🟨" },
  { value: "red_card", label: "Roja", icon: "🟥" },
  { value: "foul", label: "Falta", icon: "⚠️" },
];

const TYPE_META: Record<MatchEventType, { label: string; icon: string }> = {
  goal: { label: "Gol", icon: "⚽" },
  yellow_card: { label: "Amarilla", icon: "🟨" },
  red_card: { label: "Roja", icon: "🟥" },
  foul: { label: "Falta", icon: "⚠️" },
};

type FormState = {
  type: MatchEventType;
  team_id: string;
  player_id: string;
  minute: string;
  description: string;
};

const emptyForm: FormState = {
  type: "goal",
  team_id: "",
  player_id: "",
  minute: "",
  description: "",
};

function AdminPartidoDetalle() {
  const { id } = Route.useParams();
  const { league } = useAdminLeague();
  const qc = useQueryClient();

  const matchQuery = useQuery({
    queryKey: adminMatchKey(id),
    queryFn: () => getAdminMatchById(id),
  });
  const match = matchQuery.data ?? null;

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

  const playersQuery = useQuery({
    queryKey: adminPlayersKey(league?.id ?? "none"),
    queryFn: () => getAdminPlayers(league!.id),
    enabled: !!league,
  });
  const players = playersQuery.data ?? [];
  const playerById = useMemo(() => {
    const m = new Map<string, AdminPlayer>();
    players.forEach((p) => m.set(p.id, p));
    return m;
  }, [players]);

  const eventsQuery = useQuery({
    queryKey: adminMatchEventsKey(id),
    queryFn: () => getMatchEvents(id),
  });
  const events = eventsQuery.data ?? [];

  const matchTeams = useMemo(() => {
    if (!match) return [];
    const ids = [match.home_team_id, match.away_team_id].filter(
      (x): x is string => !!x,
    );
    return ids.map((tid) => teamById.get(tid)).filter((x): x is AdminTeam => !!x);
  }, [match, teamById]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMatchEvent | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [toDelete, setToDelete] = useState<AdminMatchEvent | null>(null);

  const playersForTeam = useMemo(
    () => (form.team_id ? players.filter((p) => p.team_id === form.team_id) : []),
    [players, form.team_id],
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, team_id: matchTeams[0]?.id ?? "" });
    setDialogOpen(true);
  };

  const openEdit = (ev: AdminMatchEvent) => {
    setEditing(ev);
    setForm({
      type: ev.type,
      team_id: ev.team_id ?? "",
      player_id: ev.player_id ?? "",
      minute: ev.minute != null ? String(ev.minute) : "",
      description: ev.description ?? "",
    });
    setDialogOpen(true);
  };

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: adminMatchEventsKey(id) });
    qc.invalidateQueries({ queryKey: adminMatchKey(id) });
    if (match) qc.invalidateQueries({ queryKey: adminMatchesKey(match.tournament_id) });
    qc.invalidateQueries({ queryKey: ["league-bundle"] });
    qc.invalidateQueries({ queryKey: ["league-scorers"] });
    qc.invalidateQueries({ queryKey: ["match-detail", id] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!match) throw new Error("Partido no disponible.");
      if (!form.type) throw new Error("Selecciona el tipo de evento.");
      if (!form.team_id) throw new Error("Selecciona el equipo.");
      if (form.team_id !== match.home_team_id && form.team_id !== match.away_team_id) {
        throw new Error("El equipo debe participar en el partido.");
      }
      const minute = parseInt(form.minute, 10);
      if (isNaN(minute) || minute < 0 || minute > 200)
        throw new Error("Minuto inválido.");
      const needsPlayer = form.type !== "foul";
      if (needsPlayer && !form.player_id)
        throw new Error("Selecciona el jugador.");
      if (form.player_id) {
        const p = playerById.get(form.player_id);
        if (!p || p.team_id !== form.team_id)
          throw new Error("El jugador no pertenece al equipo seleccionado.");
      }
      const payload = {
        team_id: form.team_id,
        player_id: form.player_id || null,
        type: form.type,
        minute,
        description: form.description.trim() || null,
      };
      if (editing) return updateMatchEvent(editing.id, payload);
      return createMatchEvent({ match_id: match.id, ...payload });
    },
    onSuccess: () => {
      toast.success(editing ? "Evento actualizado" : "Evento registrado");
      setDialogOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (eid: string) => deleteMatchEvent(eid),
    onSuccess: () => {
      toast.success("Evento eliminado");
      setToDelete(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const loading =
    matchQuery.isLoading || teamsQuery.isLoading || playersQuery.isLoading;

  const home = match?.home_team_id ? teamById.get(match.home_team_id) : null;
  const away = match?.away_team_id ? teamById.get(match.away_team_id) : null;

  return (
    <>
      <AdminTopbar title="Partido" />
      <main className="p-4 md:p-6 max-w-3xl mx-auto">
        <Link
          to="/admin/partidos"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          ← Volver a partidos
        </Link>

        {loading ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            Cargando…
          </div>
        ) : !match ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            Partido no encontrado.
          </div>
        ) : (
          <>
            <div className="mt-4 rounded-2xl border border-border bg-card p-6">
              <div className="text-xs text-muted-foreground text-center mb-3">
                {match.jornada != null ? `Jornada ${match.jornada} · ` : ""}
                {match.match_date
                  ? new Date(match.match_date).toLocaleString("es-MX", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Sin fecha"}
                {match.venue ? ` · ${match.venue}` : ""}
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                <div className="text-right font-medium truncate">{home?.name ?? "—"}</div>
                <div className="font-display font-semibold text-3xl tabular text-center min-w-[5rem]">
                  {match.home_score} - {match.away_score}
                </div>
                <div className="font-medium truncate">{away?.name ?? "—"}</div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground text-center">
                El marcador se actualiza automáticamente con los goles registrados.
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <h3 className="font-display font-semibold">Eventos del partido</h3>
              <button
                onClick={openCreate}
                disabled={matchTeams.length < 2}
                className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                + Nuevo evento
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-border bg-card divide-y divide-border/60">
              {eventsQuery.isLoading ? (
                <div className="p-8 text-sm text-muted-foreground text-center">
                  Cargando eventos…
                </div>
              ) : events.length === 0 ? (
                <div className="p-8 text-sm text-muted-foreground text-center">
                  Aún no hay eventos. Captura el primero.
                </div>
              ) : (
                events.map((ev) => {
                  const team = ev.team_id ? teamById.get(ev.team_id) : null;
                  const player = ev.player_id ? playerById.get(ev.player_id) : null;
                  const meta = TYPE_META[ev.type];
                  return (
                    <div
                      key={ev.id}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-surface-elevated/40 transition"
                    >
                      <div className="w-10 text-right tabular text-sm text-muted-foreground">
                        {ev.minute ?? 0}'
                      </div>
                      <div className="w-6 text-center">{meta.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {meta.label}
                          {player ? ` — ${player.name}` : ""}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {team?.name ?? "—"}
                          {ev.description ? ` · ${ev.description}` : ""}
                        </div>
                      </div>
                      <div className="space-x-3 whitespace-nowrap">
                        <button
                          onClick={() => openEdit(ev)}
                          className="text-xs text-muted-foreground hover:text-primary"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setToDelete(ev)}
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
          </>
        )}
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar evento" : "Nuevo evento"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label>Tipo *</Label>
              <div className="grid grid-cols-4 gap-2">
                {TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setForm({ ...form, type: t.value })}
                    className={`rounded-lg border px-2 py-3 text-xs font-medium flex flex-col items-center gap-1 transition ${
                      form.type === t.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-surface-elevated/60"
                    }`}
                  >
                    <span className="text-lg">{t.icon}</span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="team">Equipo *</Label>
                <Select
                  value={form.team_id}
                  onValueChange={(v) =>
                    setForm({ ...form, team_id: v, player_id: "" })
                  }
                >
                  <SelectTrigger id="team">
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {matchTeams.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="minute">Minuto *</Label>
                <Input
                  id="minute"
                  type="number"
                  min={0}
                  max={200}
                  value={form.minute}
                  onChange={(e) => setForm({ ...form, minute: e.target.value })}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="player">
                Jugador {form.type === "foul" ? "(opcional)" : "*"}
              </Label>
              <Select
                value={form.player_id}
                onValueChange={(v) => setForm({ ...form, player_id: v })}
                disabled={!form.team_id}
              >
                <SelectTrigger id="player">
                  <SelectValue
                    placeholder={
                      form.team_id ? "Seleccionar jugador" : "Primero elige equipo"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {playersForTeam.length === 0 ? (
                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                      Sin jugadores en este equipo.
                    </div>
                  ) : (
                    playersForTeam.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.number != null ? `#${p.number} ` : ""}
                        {p.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={200}
                placeholder="Ej: penal, autogol, falta táctica…"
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
            <AlertDialogTitle>¿Eliminar evento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si es un gol, el marcador se recalculará.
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
