import { createFileRoute, Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { AdminSidebar, AdminLayoutProvider } from "@/components/admin/AdminShell";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { session, loading } = useAuth();
  const router = useRouter();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isLogin = path === "/admin/login" || path === "/admin/login/";

  useEffect(() => {
    if (loading) return;
    if (!session && !isLogin) {
      router.navigate({ to: "/admin/login" });
    } else if (session && isLogin) {
      router.navigate({ to: "/admin/dashboard" });
    }
  }, [loading, session, isLogin, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Cargando…</div>
      </div>
    );
  }

  // Login se muestra sin shell, full-screen.
  if (isLogin) {
    return <Outlet />;
  }

  if (!session) {
    return null; // redirigiendo
  }

  return (
    <AdminLayoutProvider>
      <div className="min-h-screen flex bg-background">
        <AdminSidebar />
        <div className="flex-1 min-w-0 flex flex-col">
          <Outlet />
        </div>
      </div>
    </AdminLayoutProvider>
  );
}
