import type { DevisStatut } from "@/features/devis/models/Devis";

/** Short quote info (answer of GET /devis/verifier-qr, or a line of the manual search). */
export type DevisResume = {
  id: number;
  reference: string;
  statut: DevisStatut;
  versionCourante: number;
  totalTTC: number;
  client: { id?: number; nom: string; prenom: string | null };
};

/** GET /devis/verifier-qr?contenu=… */
export type VerificationQr = {
  valide: boolean;
  motif: "QR_INCONNU" | "DEVIS_INCONNU" | "VERSION_PERIMEE" | null;
  message: string;
  devis?: DevisResume;
};

/** Same list as the API (SIGNATURE_PAPIER_STATUTS + SIGNE_PAPIER for a replacement scan). */
export const STATUTS_SCAN: DevisStatut[] = ["ENVOYE", "RENVOYE", "ACCEPTE", "SIGNE_PAPIER"];

export const peutDeposerScan = (statut: DevisStatut) => STATUTS_SCAN.includes(statut);

export type EtapeScan = "qr" | "choix" | "pages" | "fini";
