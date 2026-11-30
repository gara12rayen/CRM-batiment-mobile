/**
 * Customer invoices, read only on the phone (ADMIN, TECHNICO; GET /factures, /factures/:id).
 * Creating, issuing or cashing an invoice stays on the web app.
 */
export type FactureStatut = "BROUILLON" | "ENVOYEE" | "PAYEE" | "ANNULEE";
export type FactureType = "ACOMPTE" | "SITUATION" | "FINALE" | "AVOIR";

export const FACTURE_STATUT: Record<
  FactureStatut,
  { label: string; couleur: string; fond: string }
> = {
  BROUILLON: { label: "Brouillon", couleur: "#475569", fond: "#F1F5F9" },
  ENVOYEE: { label: "À encaisser", couleur: "#1D4ED8", fond: "#DBEAFE" },
  PAYEE: { label: "Payée", couleur: "#15803D", fond: "#DCFCE7" },
  ANNULEE: { label: "Annulée", couleur: "#B91C1C", fond: "#FEE2E2" },
};

export const FACTURE_TYPE: Record<FactureType, string> = {
  ACOMPTE: "Acompte",
  SITUATION: "Situation",
  FINALE: "Facture",
  AVOIR: "Avoir",
};

/** Filters of the list (query « statuts »; empty = all). */
export const FILTRES_FACTURES: { cle: string; label: string; statuts: FactureStatut[] }[] = [
  { cle: "aEncaisser", label: "À encaisser", statuts: ["ENVOYEE"] },
  { cle: "payees", label: "Payées", statuts: ["PAYEE"] },
  { cle: "brouillons", label: "Brouillons", statuts: ["BROUILLON"] },
  { cle: "toutes", label: "Toutes", statuts: [] },
];

type ClientCourt = { id: number; nom: string; prenom: string | null };

/** GET /factures (list item). Amounts are numbers (Decimal serialized by the API). */
export type FactureListe = {
  id: number;
  reference: string | null;
  typeFacture: FactureType;
  statut: FactureStatut;
  numeroSituation: number | null;
  date: string;
  dateEcheance: string | null;
  montantHT: number;
  montantTTC: number;
  devis: { id: number; reference: string; client: ClientCourt } | null;
};

export type FactureLigne = {
  id: number;
  description: string;
  quantite: number;
  unite: string;
  prixUnitaireHT: number;
  montantHT: number;
};

/** GET /factures/:id */
export type FactureDetail = FactureListe & {
  dateEmission: string | null;
  datePaiement: string | null;
  dateEnvoiClient: string | null;
  montantTVA: number;
  tauxTVA: number;
  avancementCumule: number | null;
  nomClient: string | null;
  prenomClient: string | null;
  adresseClient: string | null;
  conditionsPaiement: string | null;
  referencePaiement: string | null;
  lignes: FactureLigne[];
  factureOrigine: { id: number; reference: string | null } | null;
  avoirs: { id: number; reference: string | null; montantTTC: number }[];
};

/** Title of an invoice: its number once issued; a draft has none yet. */
export function titreFacture(
  f: Pick<FactureListe, "reference" | "typeFacture" | "numeroSituation">,
): string {
  const type =
    f.typeFacture === "SITUATION" && f.numeroSituation
      ? `Situation n° ${f.numeroSituation}`
      : FACTURE_TYPE[f.typeFacture];
  return f.reference ? `${f.reference} · ${type}` : `${type} (brouillon)`;
}

/** An invoice to cash whose due date is passed (`retard` = days, from joursDeRetard). */
export const estEnRetard = (
  f: Pick<FactureListe, "statut" | "typeFacture">,
  retard: number | null,
) => f.statut === "ENVOYEE" && f.typeFacture !== "AVOIR" && retard !== null && retard > 0;
