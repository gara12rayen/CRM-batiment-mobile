import { ajouterJours } from "../../../shared/utils/dates.ts";

/**
 * Hours of the sous-traitants (« pointages »): entered in his portal, validated or refused by the
 * chef of the job site (or the office). Follow-up only, never a price.
 */
export type PointageStatut = "SOUMIS" | "VALIDE" | "REFUSE";

export const POINTAGE_STATUT: Record<
  PointageStatut,
  { label: string; couleur: string; fond: string }
> = {
  SOUMIS: { label: "En attente", couleur: "#B45309", fond: "#FEF3C7" },
  VALIDE: { label: "Validé", couleur: "#15803D", fond: "#DCFCE7" },
  REFUSE: { label: "Refusé", couleur: "#B91C1C", fond: "#FEE2E2" },
};

type Base = {
  id: number;
  date: string;
  heures: number;
  commentaire: string | null;
  statut: PointageStatut;
  motifRefus: string | null;
  chantier: { id: number; reference: string; adresse: string };
  tache: { id: number; libelle: string } | null;
};

/** GET /portail/sous-traitant/pointages?mois=AAAA-MM */
export type MesPointages = {
  mois: string;
  data: Base[];
  totaux: { valide: number; soumis: number; refuse: number };
};
export type MonPointage = Base;

/** GET /pointages (chef / office): who entered the hours. */
export type Pointage = Base & { sousTraitant: { id: number; nom: string } };

/** Same limits as the API (pointage-rules.ts). */
export const JOURS_RETRO_MAX = 60;
const HEURES_MAX = 24;

/** « 7,5 » or « 7.5 » → 7.5; a quarter of an hour at least, by quarters, 24 h at most. */
export function lireHeures(texte: string): number | undefined {
  const n = Number(texte.trim().replace(",", "."));
  if (!texte.trim() || !Number.isFinite(n)) return undefined;
  if (n < 0.25 || n > HEURES_MAX || Math.round(n * 4) !== n * 4) return undefined;
  return n;
}

/** The day must be today or in the last 60 days (« 2026-11-30 » strings compare as dates). */
export function messageJour(jour: string | null | undefined, aujourdhui: string): string | null {
  if (jour === undefined) return "Date invalide (JJ/MM/AAAA).";
  if (jour === null) return "Indiquez le jour travaillé.";
  if (jour > aujourdhui) return "On ne pointe pas un jour à venir.";
  if (jour < ajouterJours(aujourdhui, -JOURS_RETRO_MAX))
    return `${JOURS_RETRO_MAX} derniers jours seulement : contactez l’entreprise.`;
  return null;
}

/** « 2026-11 » ± n months. */
export function decalerMois(mois: string, n: number): string {
  const [a, m] = mois.split("-").map(Number);
  const d = new Date(a, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export function libelleMois(mois: string): string {
  const [a, m] = mois.split("-").map(Number);
  return `${MOIS[m - 1]} ${a}`;
}

/** 7.5 → « 7,5 h » */
export const texteHeures = (h: number) => `${String(h).replace(".", ",")} h`;
