import { useState } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/hooks/useAuth";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const nav: { to: any; label: string; icon: React.ReactNode }[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: <Icon path="M3 12 12 3l9 9M5 10v10h14V10" /> },
  { to: "/admin/torneos", label: "Torneos", icon: <Icon path="M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 17h4M12 14v3M18 2H6v7a6 6 0 0 0 12 0z" /> },
  { to: "/admin/equipos", label: "Equipos", icon: <Icon path="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
  { to: "/admin/jugadores", label: "Jugadores", icon: <Icon path="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /> },
  { to: "/admin/jornadas", label: "Jornadas", icon: <Icon path="M3 4h18v18H3zM3 10h18M8 2v4M16 2v4" /> },
  { to: "/admin/partidos", label: "Partidos", icon: <Icon path="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18" /> },
  { to: "/admin/tarjetas", label: "Tarjetas", icon: <Icon path="M7 3h8a2 2 0 0 1 2 2v16l-6-3-6 3V5a2 2 0 0 1 2-2z" /> },
];

function Icon({ path }: { path: string }) {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="px-2 flex-1 space-y-0.5">
      {nav.map((n) => {
        const active = path.startsWith(n.to);
        return (
          <Link
            key={n.to}
            to={n.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            }`}
          >
            <span className={active ? "text-primary" : ""}>{n.icon}</span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { signOut } = useAuth();
  const { league, loading } = useAdminLeague();
  const leagueLabel = loading ? "Cargando liga…" : league?.name ?? "Sin liga asignada";

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate?.();
    await signOut();
    router.navigate({ to: "/admin/login" });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <Logo to="/admin/dashboard" />
      </div>
      <div className="px-3 py-4 text-[10px] uppercase tracking-widest text-muted-foreground truncate">
        {leagueLabel}
      </div>
      <NavList onNavigate={onNavigate} />
      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground transition"
        >
          <Icon path="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export function AdminSidebar() {
  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <SidebarInner />
    </aside>
  );
}

export function AdminTopbar({ title }: { title: string }) {
  const { user } = useAuth();
  const { league, role, loading } = useAdminLeague();
  const [open, setOpen] = useState(false);

  const initials = (user?.email ?? "??")
    .split("@")[0]
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 md:px-6 bg-background/80 backdrop-blur sticky top-0 z-30">
      <div className="flex items-center gap-2 min-w-0">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              aria-label="Abrir menú"
              className="md:hidden -ml-1 inline-flex items-center justify-center h-9 w-9 rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition"
            >
              <Icon path="M3 6h18M3 12h18M3 18h18" />
            </button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="p-0 w-64 bg-sidebar text-sidebar-foreground border-sidebar-border"
          >
            <SidebarInner onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="min-w-0">
          <h1 className="font-display text-base font-semibold truncate">{title}</h1>
          {!loading && league && (
            <div className="text-[11px] text-muted-foreground truncate">
              {league.name} · /{league.slug}{role && <span className="ml-1 text-primary">· {role}</span>}
            </div>
          )}
          {!loading && !league && (
            <div className="text-[11px] text-muted-foreground">No tienes una liga asignada todavía.</div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {league && (
          <Link
            to="/liga/$slug"
            params={{ slug: league.slug }}
            className="hidden sm:inline-flex text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md border border-border"
          >
            Ver liga pública →
          </Link>
        )}
        <div className="h-8 w-8 rounded-full bg-primary/20 ring-1 ring-primary/40 flex items-center justify-center text-xs font-semibold text-primary">
          {initials}
        </div>
      </div>
    </header>
  );
}
