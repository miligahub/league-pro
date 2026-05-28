// Helper centralizado para calcular zonas de la tabla general.
// MVP: solo Liguilla (top) y Descenso (bottom). Sin solapamientos.

export type ZoneKind = "playoff" | "relegation" | "none";

export type ZoneConfig = {
  playoffSlots: number;
  relegationSlots: number;
};

export const DEFAULT_ZONE_CONFIG: ZoneConfig = {
  playoffSlots: 4,
  relegationSlots: 0,
};

export type ResolvedZones = {
  playoff: number;
  relegation: number;
};

/**
 * Aplica los slots a un total de equipos garantizando que nunca se crucen.
 * Si `playoff + relegation > total`, la zona de descenso se recorta.
 */
export function resolveZones(total: number, cfg: ZoneConfig): ResolvedZones {
  const playoff = Math.max(0, Math.min(cfg.playoffSlots, total));
  const remaining = Math.max(0, total - playoff);
  const relegation = Math.max(0, Math.min(cfg.relegationSlots, remaining));
  return { playoff, relegation };
}

/**
 * Devuelve el tipo de zona para una posición 0-indexada.
 */
export function getZoneForPosition(
  index: number,
  total: number,
  cfg: ZoneConfig,
): ZoneKind {
  const { playoff, relegation } = resolveZones(total, cfg);
  if (index < playoff) return "playoff";
  if (relegation > 0 && index >= total - relegation) return "relegation";
  return "none";
}

export type LegendItem = { kind: ZoneKind; label: string; className: string };

/**
 * Construye la leyenda dinámica. Omite descenso cuando relegation_slots = 0
 * o cuando no caben equipos en esa zona.
 */
export function buildLegend(total: number, cfg: ZoneConfig): LegendItem[] {
  const { playoff, relegation } = resolveZones(total, cfg);
  const items: LegendItem[] = [];
  if (playoff > 0) {
    items.push({ kind: "playoff", label: "Liguilla", className: "bg-primary" });
  }
  if (relegation > 0) {
    items.push({ kind: "relegation", label: "Descenso", className: "bg-destructive/70" });
  }
  return items;
}

export function zoneClassName(kind: ZoneKind): string {
  if (kind === "playoff") return "bg-primary";
  if (kind === "relegation") return "bg-destructive/70";
  return "bg-transparent";
}
