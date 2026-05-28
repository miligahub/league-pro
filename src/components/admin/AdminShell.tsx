import { createContext, useContext, useEffect, useState } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/hooks/useAuth";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ---------- Layout context (desktop collapse + mobile drawer) ----------

type AdminLayoutCtx = {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  toggleCollapsed: () => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
};

const Ctx = createContext<AdminLayoutCtx | null>(null);
const STORAGE_KEY = "admin-sidebar-collapsed";

export function AdminLayoutProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === "1") setCollapsedState(true);
    } catch {
      /* ignore */
    }
  }, []);

  const setCollapsed = (v: boolean) => {
    setCollapsedState(v);
    try {
      localStorage.setItem(STORAGE_KEY, v ? "1" : "0");
    } catch {
      /* ignore */
    }
  };

  return (
    <Ctx.Provider
      value={{
        collapsed,
        setCollapsed,
        toggleCollapsed: () => setCollapsed(!collapsed),
        mobileOpen,
        setMobileOpen,
      }}
    >
      <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
    </Ctx.Provider>
  );
}

function useAdminLayout() {
  const v = useContext(Ctx);
  if (!v) throw new Error("AdminLayoutProvider missing");
  return v;
}

// ---------- Nav items ----------

const nav: { to: any; label: string; icon: React.ReactNode }[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: <Icon path="M3 12 12 3l9 9M5 10v10h14V10" /> },
  { to: "/admin/torneos", label: "Torneos", icon: <Icon path="M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 17h4M12 14v3M18 2H6v7a6 6 0 0 0 12 0z" /> },
  { to: "/admin/equipos", label: "Equipos", icon: <Icon path="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
  { to: "/admin/jugadores", label: "Jugadores", icon: <Icon path="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /> },
  { to: "/admin/jornadas", label: "Jornadas", icon: <Icon path="M3 4h18v18H3zM3 10h18M8 2v4M16 2v4" /> },
  { to: "/admin/partidos", label: "Partidos", icon: <Icon path="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18" /> },
  { to: "/admin/tarjetas", label: "Tarjetas", icon: <Icon path="M7 3h8a2 2 0 0 1 2 2v16l-6-3-6 3V5a2 2 0 0 1 2-2z" /> },
];

function Icon({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

// ---------- Item with optional tooltip when collapsed ----------

function NavItem({
  active,
  icon,
  label,
  collapsed,
  onClick,
  href,
  external,
  disabled,
}: {
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
  onClick?: (e: React.MouseEvent) => void;
  href?: any;
  external?: boolean;
  disabled?: boolean;
}) {
  const base = `flex items-center ${
    collapsed ? "justify-center px-0" : "gap-3 px-3"
  } py-2 rounded-lg text-sm transition ${
    active
      ? "bg-sidebar-accent text-sidebar-accent-foreground"
      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
  } ${disabled ? "opacity-40 pointer-events-none" : ""}`;

  const content = (
    <>
      <span className={active ? "text-primary" : ""}>{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </>
  );

  const node = href ? (
    external ? (
      <a href={href} target="_blank" rel="noreferrer" onClick={onClick} className={base}>
        {content}
      </a>
    ) : (
      <Link to={href} onClick={onClick} className={base}>
        {content}
      </Link>
    )
  ) : (
    <button type="button" onClick={onClick} className={`w-full text-left ${base}`}>
      {content}
    </button>
  );

  if (!collapsed) return node;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{node}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

// ---------- Sidebar inner (used by desktop + mobile drawer) ----------

function SidebarInner({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { signOut } = useAuth();
  const { league, loading } = useAdminLeague();

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate?.();
    await signOut();
    router.navigate({ to: "/admin/login" });
  };

  return (
    <div className="flex h-full flex-col">
      <div
        className={`h-14 flex items-center border-b border-sidebar-border ${
          collapsed ? "justify-center px-0" : "px-4"
        }`}
      >
        {collapsed ? (
          <Link
            to="/admin/dashboard"
            onClick={onNavigate}
            className="h-9 w-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center font-display font-bold"
            aria-label="MiLiga"
          >
            M
          </Link>
        ) : (
          <Logo to="/admin/dashboard" />
        )}
      </div>

      {!collapsed && (
        <div className="px-3 py-4 text-[10px] uppercase tracking-widest text-muted-foreground truncate">
          {loading ? "Cargando liga…" : league?.name ?? "Sin liga asignada"}
        </div>
      )}
      {collapsed && <div className="h-2" />}

      <nav className="px-2 flex-1 space-y-0.5">
        {nav.map((n) => (
          <NavItem
            key={n.to}
            href={n.to}
            label={n.label}
            icon={n.icon}
            active={path.startsWith(n.to)}
            collapsed={collapsed}
            onClick={onNavigate}
          />
        ))}
      </nav>

      <div className="p-2 border-t border-sidebar-border space-y-0.5">
        {league ? (
          <NavItem
            href={`/liga/${league.slug}`}
            external
            label="Ver liga pública"
            icon={<Icon path="M15 3h6v6M10 14 21 3M21 14v7H3V3h7" />}
            collapsed={collapsed}
            onClick={onNavigate}
          />
        ) : (
          <NavItem
            disabled
            label="Sin liga asignada"
            icon={<Icon path="M15 3h6v6M10 14 21 3M21 14v7H3V3h7" />}
            collapsed={collapsed}
          />
        )}
        <NavItem
          label="Cerrar sesión"
          icon={<Icon path="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />}
          collapsed={collapsed}
          onClick={handleLogout}
        />
      </div>
    </div>
  );
}

// ---------- Public components ----------

export function AdminSidebar() {
  const { collapsed } = useAdminLayout();
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <SidebarInner collapsed={collapsed} />
    </aside>
  );
}

export function AdminTopbar({ title }: { title: string }) {
  const { user } = useAuth();
  const { league, role, loading } = useAdminLeague();
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useAdminLayout();

  const initials = (user?.email ?? "??").split("@")[0].slice(0, 2).toUpperCase();

  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 md:px-6 bg-background/80 backdrop-blur sticky top-0 z-30">
      <div className="flex items-center gap-2 min-w-0">
        {/* Mobile hamburger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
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
            <SidebarInner collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expandir sidebar" : "Contraer sidebar"}
          className="hidden md:inline-flex items-center justify-center h-9 w-9 rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition"
        >
          <Icon
            path={
              collapsed
                ? "M9 18l6-6-6-6"
                : "M15 18l-6-6 6-6"
            }
          />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-base font-semibold truncate">{title}</h1>
          {!loading && league && (
            <div className="text-[11px] text-muted-foreground truncate">
              {league.name} · /{league.slug}
              {role && <span className="ml-1 text-primary">· {role}</span>}
            </div>
          )}
          {!loading && !league && (
            <div className="text-[11px] text-muted-foreground">
              No tienes una liga asignada todavía.
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-primary/20 ring-1 ring-primary/40 flex items-center justify-center text-xs font-semibold text-primary">
          {initials}
        </div>
      </div>
    </header>
  );
}
