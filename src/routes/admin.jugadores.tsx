import { createFileRoute } from "@tanstack/react-router";
import { AdminPlaceholder } from "./admin.torneos";

export const Route = createFileRoute("/admin/jugadores")({
  component: () => <AdminPlaceholder title="Jugadores" description="Plantillas, números y posiciones." cta="+ Nuevo jugador" />,
});
