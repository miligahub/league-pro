import { createFileRoute } from "@tanstack/react-router";
import { AdminTopbar } from "@/components/admin/AdminShell";

export function AdminPlaceholder({ title, description, cta }: { title: string; description: string; cta: string }) {
  return (
    <>
      <AdminTopbar title={title} />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
          <button className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition">
            {cta}
          </button>
        </div>
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>
          </div>
          <div className="font-display font-semibold">Aún no hay datos</div>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">Conecta Supabase y empieza a capturar la información de tu liga.</p>
        </div>
      </main>
    </>
  );
}

export const Route = createFileRoute("/admin/torneos")({
  component: () => <AdminPlaceholder title="Torneos" description="Apertura, clausura, copas y más." cta="Nuevo torneo" />,
});
