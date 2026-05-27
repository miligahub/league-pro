import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { StandingsTable } from "@/components/league/StandingsTable";
import { standings as demoStandings } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cancha — Tu liga, como una profesional" },
      { name: "description", content: "Resultados, estadísticas y tablas en tiempo real para ligas de fútbol amateur." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition">Producto</a>
            <a href="#demo" className="hover:text-foreground transition">Demo</a>
            <Link to="/liga/$slug" params={{ slug: "liga-norte" }} className="hover:text-foreground transition">Ligas</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/admin/login" className="text-sm text-muted-foreground hover:text-foreground px-3 py-2">Iniciar sesión</Link>
            <Link to="/admin/login" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition">
              Crear mi liga
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 pitch-grid opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[900px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-24 md:pt-32 md:pb-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs text-muted-foreground border border-border bg-card/50 backdrop-blur rounded-full px-3 py-1.5 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Plataforma para ligas amateur · Beta abierta
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]">
              Tu liga,<br />
              <span className="text-primary">como una profesional.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
              Resultados, estadísticas, calendario y tablas en tiempo real para
              ligas locales de fútbol amateur. Sin Excel, sin grupos de WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/admin/login" className="bg-primary text-primary-foreground font-medium px-5 py-3 rounded-lg hover:opacity-90 transition glow-primary">
                Crear mi liga →
              </Link>
              <Link to="/liga/$slug" params={{ slug: "liga-norte" }} className="border border-border-strong bg-card/50 backdrop-blur font-medium px-5 py-3 rounded-lg hover:bg-surface-elevated transition">
                Ver demo
              </Link>
            </div>
          </div>

          {/* Mockup */}
          <div id="demo" className="mt-20 relative">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-primary/30 to-transparent blur-sm" />
            <div className="relative rounded-2xl border border-border-strong bg-surface overflow-hidden shadow-2xl">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-surface-elevated">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-warning/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary/60" />
                </div>
                <div className="flex-1 text-center text-xs text-muted-foreground tabular">cancha.app/liga/liga-norte/tabla</div>
              </div>
              <div className="p-4 md:p-6 bg-background">
                <StandingsTable rows={demoStandings} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="border-b border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl mb-16">
            <div className="text-sm text-primary font-medium uppercase tracking-wider mb-3">Características</div>
            <h2 className="font-display text-4xl md:text-5xl font-semibold">
              Todo lo que tu liga necesita.<br />
              <span className="text-muted-foreground">Nada que no.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden">
            {features.map((f) => (
              <div key={f.title} className="bg-card p-6 hover:bg-surface-elevated transition">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-display font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-30" />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
            Profesionaliza tu liga<br />en <span className="text-primary">minutos</span>.
          </h2>
          <p className="mt-5 text-muted-foreground max-w-lg mx-auto">
            Crea tu liga, sube tus equipos y comparte un link público. Tus jugadores y aficionados ya están listos para verlo.
          </p>
          <Link to="/admin/login" className="mt-8 inline-flex bg-primary text-primary-foreground font-medium px-6 py-3 rounded-lg hover:opacity-90 transition glow-primary">
            Crear mi liga gratis →
          </Link>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <Logo />
          <div>© 2026 Cancha. Hecho para el fútbol amateur.</div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    title: "Tabla general en vivo",
    desc: "Puntos, diferencia de goles y posiciones se calculan automáticamente con cada resultado.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18M7 14l4-4 4 4 5-5"/></svg>,
  },
  {
    title: "Calendario y jornadas",
    desc: "Organiza partidos por jornada con fecha, hora y cancha. Tus equipos ven todo en un solo lugar.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  },
  {
    title: "Goleadores y tarjetas",
    desc: "Registra goles, amarillas y rojas en segundos. Estadísticas individuales sin esfuerzo.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>,
  },
  {
    title: "Link público por liga",
    desc: "Cada liga tiene su propio enlace. Tus jugadores y aficionados no necesitan crear cuenta.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>,
  },
  {
    title: "Multi-torneo",
    desc: "Apertura, clausura, copas. Maneja varias competencias bajo una sola administración.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.45 1-1 1H7v4h10v-4h-2c-.55 0-1-.45-1-1v-2.34M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>,
  },
  {
    title: "Diseño deportivo premium",
    desc: "Una experiencia digna del nivel de tus jugadores. Optimizado para móvil y escritorio.",
    icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/></svg>,
  },
];
