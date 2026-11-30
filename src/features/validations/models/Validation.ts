/**
 * Admin validations (partie 4) — 3 tabs, same as the web and GET /validations/compteurs:
 * - « Signatures papier » : quotes in SIGNE_PAPIER (scan to compare with the quote) — ADMIN
 * - « Livraisons »        : deliveries with gaps (statutControle A_VERIFIER) — ADMIN, ASSISTANTE
 * - « Factures »          : supplier invoices sent from the field (dépenses BROUILLON)
 */
export type OngletValidation = "signatures" | "livraisons" | "factures";

type FichierInfo = { id: number; nom: string; mime: string };
type Personne = { id: number; nom: string; prenom: string | null } | null;

/** GET /devis?statuts=SIGNE_PAPIER (list item) */
export type DevisPapier = {
  id: number;
  reference: string;
  versionCourante: number;
  totalTTC: number;
  signaturePapierLe: string | null;
  client: { nom: string; prenom: string | null };
};

/** GET /devis/:id — only the proof of the paper signature is used here. */
export type PreuveSignaturePapier = {
  signaturePapierFichier:
    | (FichierInfo & {
        sha256: string | null;
        latitude: number | null;
        longitude: number | null;
        createdAt: string;
      })
    | null;
  signaturePapierPar: Personne;
};

/** GET /receptions?statutControle=A_VERIFIER */
export type ReceptionAVerifier = {
  id: number;
  dateReception: string;
  notes: string | null;
  commandeFournisseur: {
    id: number;
    reference: string;
    fournisseur: { nom: string };
    chantier: { id: number; reference: string } | null;
  };
  user: Personne;
  ecarts: {
    id: number;
    type: "MANQUANT" | "EN_TROP" | "INCONNU" | "ABIME";
    libelle: string;
    quantite: number | null;
    commentaire: string | null;
  }[];
  fichiers: FichierInfo[];
};

/** GET /depenses?statut=BROUILLON */
export type DepenseAValider = {
  id: number;
  reference: string;
  fournisseurNom: string;
  numeroFacture: string;
  dateFacture: string;
  montantHT: number;
  montantTVA: number;
  montantTTC: number;
  champsDouteux: string[];
  chantier: { id: number; reference: string } | null;
  commandeFournisseur: { id: number; reference: string } | null;
  createur: Personne;
  fichiers: FichierInfo[];
};

export const ECART_LIBELLES: Record<ReceptionAVerifier["ecarts"][number]["type"], string> = {
  MANQUANT: "Manquant",
  EN_TROP: "En trop",
  INCONNU: "Non commandé",
  ABIME: "Abîmé",
};

/** Names of the OCR fields the office should check (champsDouteux of the API). */
export const CHAMPS_LIBELLES: Record<string, string> = {
  fournisseurNom: "fournisseur",
  numeroFacture: "numéro",
  dateFacture: "date",
  montantHT: "montant HT",
  montantTVA: "TVA",
  montantTTC: "montant TTC",
};
