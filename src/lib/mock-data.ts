export type Team = {
  id: string;
  name: string;
  short: string;
  color: string;
};

export type StandingRow = {
  team: Team;
  pj: number;
  g: number;
  e: number;
  p: number;
  gf: number;
  gc: number;
};

export type Match = {
  id: string;
  date: string; // ISO
  home: Team;
  away: Team;
  homeScore: number | null;
  awayScore: number | null;
  status: "scheduled" | "live" | "finished";
  jornada: number;
  venue?: string;
};

export type Scorer = {
  id: string;
  name: string;
  team: Team;
  goals: number;
  matches: number;
};

export const league = {
  slug: "liga-norte",
  name: "Liga Norte Amateur",
  season: "Clausura 2026",
  city: "Monterrey, MX",
};

export const teams: Team[] = [
  { id: "t1", name: "Atlético Norte", short: "ATN", color: "oklch(0.7 0.2 25)" },
  { id: "t2", name: "Deportivo Roble", short: "DRB", color: "oklch(0.7 0.18 145)" },
  { id: "t3", name: "Club Halcones", short: "HAL", color: "oklch(0.65 0.18 250)" },
  { id: "t4", name: "Real San Pedro", short: "RSP", color: "oklch(0.75 0.16 80)" },
  { id: "t5", name: "Tigres FC", short: "TIG", color: "oklch(0.78 0.18 70)" },
  { id: "t6", name: "Inter Valle", short: "IVL", color: "oklch(0.6 0.2 290)" },
  { id: "t7", name: "Cóndores", short: "CND", color: "oklch(0.55 0.14 200)" },
  { id: "t8", name: "Unión Sur", short: "USR", color: "oklch(0.7 0.18 15)" },
];

export const standings: StandingRow[] = [
  { team: teams[0], pj: 10, g: 8, e: 1, p: 1, gf: 24, gc: 8 },
  { team: teams[1], pj: 10, g: 7, e: 2, p: 1, gf: 22, gc: 10 },
  { team: teams[2], pj: 10, g: 6, e: 2, p: 2, gf: 19, gc: 11 },
  { team: teams[3], pj: 10, g: 5, e: 3, p: 2, gf: 17, gc: 13 },
  { team: teams[4], pj: 10, g: 4, e: 3, p: 3, gf: 14, gc: 12 },
  { team: teams[5], pj: 10, g: 3, e: 3, p: 4, gf: 11, gc: 14 },
  { team: teams[6], pj: 10, g: 2, e: 2, p: 6, gf: 9, gc: 18 },
  { team: teams[7], pj: 10, g: 1, e: 2, p: 7, gf: 7, gc: 22 },
];

export function computeStanding(r: StandingRow) {
  return {
    ...r,
    dg: r.gf - r.gc,
    pts: r.g * 3 + r.e,
  };
}

const now = Date.now();
const day = 86400000;

export const matches: Match[] = [
  { id: "m1", date: new Date(now + 2 * day).toISOString(), home: teams[0], away: teams[2], homeScore: null, awayScore: null, status: "scheduled", jornada: 11, venue: "Cancha Municipal 1" },
  { id: "m2", date: new Date(now + 2 * day).toISOString(), home: teams[1], away: teams[4], homeScore: null, awayScore: null, status: "scheduled", jornada: 11 },
  { id: "m3", date: new Date(now + 2 * day).toISOString(), home: teams[3], away: teams[7], homeScore: null, awayScore: null, status: "scheduled", jornada: 11 },
  { id: "m4", date: new Date(now - 5 * day).toISOString(), home: teams[0], away: teams[1], homeScore: 2, awayScore: 1, status: "finished", jornada: 10 },
  { id: "m5", date: new Date(now - 5 * day).toISOString(), home: teams[2], away: teams[3], homeScore: 3, awayScore: 0, status: "finished", jornada: 10 },
  { id: "m6", date: new Date(now - 5 * day).toISOString(), home: teams[4], away: teams[5], homeScore: 1, awayScore: 1, status: "finished", jornada: 10 },
  { id: "m7", date: new Date(now - 5 * day).toISOString(), home: teams[6], away: teams[7], homeScore: 2, awayScore: 2, status: "finished", jornada: 10 },
];

export const scorers: Scorer[] = [
  { id: "p1", name: "Diego Ramírez", team: teams[0], goals: 12, matches: 10 },
  { id: "p2", name: "Luis Hernández", team: teams[1], goals: 10, matches: 10 },
  { id: "p3", name: "Carlos Vega", team: teams[2], goals: 9, matches: 9 },
  { id: "p4", name: "Miguel Torres", team: teams[3], goals: 7, matches: 10 },
  { id: "p5", name: "Andrés Mora", team: teams[0], goals: 6, matches: 8 },
  { id: "p6", name: "Javier Cruz", team: teams[4], goals: 6, matches: 10 },
  { id: "p7", name: "Pedro Solís", team: teams[1], goals: 5, matches: 9 },
  { id: "p8", name: "Iván Castro", team: teams[5], goals: 5, matches: 10 },
];
