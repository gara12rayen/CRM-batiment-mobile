import { ajouterJours } from "../../../shared/utils/dates.ts";

/**
 * Team planning (GET /planning?du=&au=, 45 days at most): dated tasks of the open job sites (the
 * chef: his own) and the periods when sous-traitants are NOT available. Shown one week at a time.
 */
type Intervenant = { id: number; nom: string; prenom: string | null; role: string };

export type TachePlanning = {
  id: number;
  libelle: string;
  statut: string;
  avancement: number;
  dateDebut: string;
  dateFin: string | null;
  chantier: { id: number; reference: string; adresse: string; statut: string };
  intervenants: Intervenant[];
};

export type Indisponibilite = {
  id: number;
  dateDebut: string;
  dateFin: string;
  notes: string | null;
  sousTraitant: { id: number; nom: string; userId: number | null };
};

export type PlanningReponse = {
  du: string;
  au: string;
  taches: TachePlanning[];
  indisponibilites: Indisponibilite[];
};

/** « 2026-12-02 » (any day) → the Monday of its week. */
export function lundiDe(jour: string): string {
  const [a, m, j] = jour.split("-").map(Number);
  const decalage = (new Date(a, m - 1, j).getDay() + 6) % 7; // Monday = 0
  return ajouterJours(jour, -decalage);
}

export const joursSemaine = (lundi: string) =>
  Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));

/** The API stores days at 00:00 UTC: the day is the date part of the ISO string. */
const jourApi = (iso: string) => iso.slice(0, 10);

/** A task without end date lasts one day. */
export function couvreLeJour(debut: string, fin: string | null, jour: string): boolean {
  return jourApi(debut) <= jour && jour <= jourApi(fin ?? debut);
}

/** The week day by day: tasks of the day and unavailable sous-traitants. */
export function parJour(p: Pick<PlanningReponse, "taches" | "indisponibilites">, jours: string[]) {
  return jours.map((jour) => ({
    jour,
    taches: p.taches.filter((t) => couvreLeJour(t.dateDebut, t.dateFin, jour)),
    indisponibles: p.indisponibilites.filter((i) => couvreLeJour(i.dateDebut, i.dateFin, jour)),
  }));
}

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/** « 2026-12-02 » → « mercredi 02/12 ». */
export function libelleJour(jour: string): string {
  const [a, m, j] = jour.split("-").map(Number);
  const index = (new Date(a, m - 1, j).getDay() + 6) % 7;
  return `${JOURS[index]} ${String(j).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}
