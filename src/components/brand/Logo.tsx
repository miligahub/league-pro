import { Link } from "@tanstack/react-router";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 group">
      <div className="relative h-8 w-8 rounded-lg bg-primary/15 ring-1 ring-primary/30 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-60" />
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-primary relative" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
        </svg>
      </div>
      <span className="font-display font-semibold tracking-tight text-foreground">
        Cancha<span className="text-primary">.</span>
      </span>
    </Link>
  );
}
