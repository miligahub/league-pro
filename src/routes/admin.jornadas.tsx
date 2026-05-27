import { createFileRoute } from "@tanstack/react-router";
import { AdminPlaceholder } from "./admin.torneos";

export const Route = createFileRoute("/admin/jornadas")({
  component: () => <AdminPlaceholder title="Jornadas" description="Programa los partidos por fecha de juego." cta="+ Nueva jornada" />,
});
