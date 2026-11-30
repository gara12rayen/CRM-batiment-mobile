/**
 * Admin dashboard (partie 4) — GET /dashboard (ADMIN), one call for all indicators.
 * Only the fields shown on the phone are typed. Amounts are numbers (the API serialises Decimals).
 */
export type DashboardAdmin = {
  periodeJours: number;
  devis: { envoyes: number; acceptes: number; refuses: number; tauxConversion: number };
  chiffreAffaires: { signeMoisHT: number; devisSignesMois: number };
  facturesImpayees: {
    nombre: number;
    montantTTC: number;
    enRetard: { nombre: number; montantTTC: number };
  };
  chantiersEnRetard: {
    nombre: number;
    liste: {
      id: number;
      reference: string;
      dateFin: string;
      joursRetard: number;
      client: { nom: string };
    }[];
  };
  commandesEnAttente: number;
  sav: { ouverts: number; urgents: number };
};

/** GET /validations/compteurs — signaturesPapier is null for a non-admin. */
export type CompteursValidations = {
  signaturesPapier: number | null;
  livraisons: number;
  depenses: number;
};

/** The 5 key indicators of the specification (each one opens its detail). */
export type Indicateur = "ca" | "conversion" | "factures" | "chantiers" | "commandes";

export const INDICATEURS: Record<Indicateur, string> = {
  ca: "CA signé du mois",
  conversion: "Taux de conversion",
  factures: "Factures impayées",
  chantiers: "Chantiers en retard",
  commandes: "Commandes en attente",
};

export const estIndicateur = (v: unknown): v is Indicateur =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(INDICATEURS, v);

/** A line of an indicator detail. */
export type LigneDetail = {
  id: string;
  titre: string;
  sousTitre: string;
  valeur?: string;
  alerte?: boolean;
  /** Screen opened by a tap (none = information only) */
  cible?: { pathname: "/devis/[id]" | "/chantiers/[id]" | "/factures/[id]"; id: number };
};

export const COMMANDES_EN_ATTENTE = ["CREEE", "ENVOYEE", "EXPEDIEE", "PARTIELLE"] as const;

/** True when the ISO date is in the current month (phone local time). */
export function estDuMois(iso: string | null | undefined, maintenant = new Date()): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  return (
    !Number.isNaN(d.getTime()) &&
    d.getFullYear() === maintenant.getFullYear() &&
    d.getMonth() === maintenant.getMonth()
  );
}

/** Days between an ISO due date and today (positive = late). null without a date. */
export function joursDeRetard(
  iso: string | null | undefined,
  maintenant = new Date(),
): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const jour = (x: Date) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
  return Math.round((jour(maintenant) - jour(d)) / 86_400_000);
}
