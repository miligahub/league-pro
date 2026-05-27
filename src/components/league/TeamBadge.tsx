import type { Team } from "@/lib/mock-data";

export function TeamBadge({ team, size = "md", showName = true }: { team: Team; size?: "sm" | "md" | "lg"; showName?: boolean }) {
  const sizes = {
    sm: { box: "h-6 w-6 text-[10px]", text: "text-sm" },
    md: { box: "h-8 w-8 text-xs", text: "text-sm" },
    lg: { box: "h-12 w-12 text-sm", text: "text-base" },
  }[size];

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`${sizes.box} rounded-md flex items-center justify-center font-display font-semibold shrink-0 ring-1 ring-border`}
        style={{ background: `color-mix(in oklab, ${team.color} 18%, var(--surface))`, color: team.color }}
      >
        {team.short}
      </div>
      {showName && <span className={`${sizes.text} font-medium truncate`}>{team.name}</span>}
    </div>
  );
}
