import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminTeamsKey,
  createTeam,
  deleteTeam,
  getAdminTeams,
  updateTeam,
  type AdminTeam,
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

export const Route = createFileRoute("/admin/equipos")({
  component: Equipos,
});

type FormState = {
  name: string;
  short_name: string;
  color: string;
  logo_url: string;
};

const emptyForm: FormState = { name: "", short_name: "", color: "", logo_url: "" };

function Equipos() {
  const { league, loading: leagueLoading } = useAdminLeague();
  const qc = useQueryClient();

  const teamsQuery = useQuery({
    queryKey: adminTeamsKey(league?.id ?? "none"),
    queryFn: () => getAdminTeams(league!.id),
    enabled: !!league,
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTeam | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [toDelete, setToDelete] = useState<AdminTeam | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (t: AdminTeam) => {
    setEditing(t);
    setForm({
      name: t.name,
      short_name: t.short_name ?? "",
      color: t.color ?? "",
      logo_url: t.logo_url ?? "",
    });
    setDialogOpen(true);
  };

  const invalidate = () => {
    if (league) qc.invalidateQueries({ queryKey: adminTeamsKey(league.id) });
    qc.invalidateQueries({ queryKey: ["league-bundle"] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!league) throw new Error("No tienes una liga asignada.");
      const name = form.name.trim();
      if (!name) throw new Error("El nombre es obligatorio.");
      const payload = {
        name,
        short_name: form.short_name.trim() || null,
        color: form.color.trim() || null,
        logo_url: form.logo_url.trim() || null,
      };
      if (editing) return updateTeam(editing.id, payload);
      return createTeam({ league_id: league.id, ...payload });
    },
    onSuccess: () => {
      toast.success(editing ? "Equipo actualizado" : "Equipo creado");
      setDialogOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTeam(id),
    onSuccess: () => {
      toast.success("Equipo eliminado");
      setToDelete(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const teams = teamsQuery.data ?? [];
  const loading = leagueLoading || teamsQuery.isLoading;

  return (
    <>
      <AdminTopbar title="Equipos" />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">Equipos</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {loading
                ? "Cargando…"
                : `${teams.length} equipo${teams.length === 1 ? "" : "s"} inscrito${teams.length === 1 ? "" : "s"}.`}
            </p>
          </div>
          <button
            onClick={openCreate}
            disabled={!league}
            className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            + Nuevo equipo
          </button>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-muted-foreground text-center">Cargando equipos…</div>
          ) : teamsQuery.error ? (
            <div className="p-8 text-sm text-destructive text-center">
              Error al cargar equipos.
            </div>
          ) : !league ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              No tienes una liga asignada.
            </div>
          ) : teams.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground text-center">
              Aún no hay equipos. Crea el primero.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-surface-elevated/50">
                  <th className="text-left font-medium py-3 px-4">Equipo</th>
                  <th className="text-left font-medium py-3 px-4">Abreviación</th>
                  <th className="text-left font-medium py-3 px-4">Color</th>
                  <th className="text-right font-medium py-3 px-4 w-32"></th>
                </tr>
              </thead>
              <tbody>
                {teams.map((t) => {
                  const short =
                    (t.short_name ?? t.name.slice(0, 3)).toUpperCase().slice(0, 3) || "—";
                  const color = t.color || "oklch(0.7 0.18 145)";
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/40"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-8 w-8 rounded-md ring-1 ring-border flex items-center justify-center font-display font-semibold text-xs"
                            style={{
                              background: `color-mix(in oklab, ${color} 18%, var(--surface))`,
                              color,
                            }}
                          >
                            {short}
                          </div>
                          <span className="font-medium">{t.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground tabular">
                        {t.short_name ?? "—"}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground tabular">
                        {t.color ?? "—"}
                      </td>
                      <td className="py-3 px-4 text-right space-x-3">
                        <button
                          onClick={() => openEdit(t)}
                          className="text-xs text-muted-foreground hover:text-primary"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setToDelete(t)}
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
            <DialogTitle>{editing ? "Editar equipo" : "Nuevo equipo"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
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
            <div className="space-y-1.5">
              <Label htmlFor="short_name">Abreviación</Label>
              <Input
                id="short_name"
                value={form.short_name}
                onChange={(e) => setForm({ ...form, short_name: e.target.value })}
                maxLength={6}
                placeholder="Ej: BAR"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                maxLength={64}
                placeholder="oklch(...) o #hex"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="logo_url">Logo URL</Label>
              <Input
                id="logo_url"
                type="url"
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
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
            <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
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
