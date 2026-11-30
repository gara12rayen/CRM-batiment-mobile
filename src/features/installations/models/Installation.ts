/**
 * Delegated installations (partie 4, office side): an outside installer does the pose.
 * Same 8 steps as the API (InstallationEtape). Menu only for companies in « Régie » or « Les deux ».
 */
export type Etape =
  | "DEVIS_SIGNE"
  | "INSTALLATEUR_PROPOSE"
  | "MISSION_ACCEPTEE"
  | "LIVRAISON"
  | "POSE"
  | "FINITIONS"
  | "TERMINEE"
  | "CLOTUREE";

export const ETAPES: { cle: Etape; label: string }[] = [
  { cle: "DEVIS_SIGNE", label: "Devis signé" },
  { cle: "INSTALLATEUR_PROPOSE", label: "Installateur proposé" },
  { cle: "MISSION_ACCEPTEE", label: "Mission acceptée" },
  { cle: "LIVRAISON", label: "Livraison" },
  { cle: "POSE", label: "Pose" },
  { cle: "FINITIONS", label: "Finitions" },
  { cle: "TERMINEE", label: "Terminée (PV signé)" },
  { cle: "CLOTUREE", label: "Clôturée" },
];

export const libelleEtape = (e: Etape) => ETAPES.find((x) => x.cle === e)?.label ?? e;
export const indexEtape = (e: Etape) => ETAPES.findIndex((x) => x.cle === e);

export type ModeInstallation = "POSE" | "REGIE" | "LES_DEUX";

/** « Installations déléguées » exists only for « Régie » or « Les deux » companies. */
export const installationsVisibles = (mode: ModeInstallation | null | undefined) =>
  mode === "REGIE" || mode === "LES_DEUX";

type Personne = { id: number; nom: string; prenom: string | null } | null;
type FichierInfo = { id: number; nom: string; mime: string };

export type LivraisonInstallation = {
  id: number;
  reference: string;
  statutLivraison: string;
  dateLivraisonPrevue: string | null;
  fournisseur: { nom: string };
};

/** GET /installations (list item). */
export type InstallationListe = {
  id: number;
  reference: string;
  etape: Etape;
  dateSouhaitee: string | null;
  dateProposee: string | null;
  dateConfirmee: string | null;
  pvAVerifier: boolean;
  enRetard: boolean;
  alerteLivraison: boolean;
  chantier: {
    id: number;
    reference: string;
    adresse: string;
    client: { nom: string; prenom: string | null; telephone: string | null };
  };
  sousTraitant: { id: number; nom: string; telephone: string | null; userId: number | null } | null;
  livraisons: LivraisonInstallation[];
};

export type Signalement = {
  id: number;
  type: "RESERVE" | "RETARD" | "INCIDENT";
  description: string;
  statut: "OUVERT" | "TRAITE";
  savDemande: boolean;
  createdAt: string;
  auteur: Personne;
  photos: FichierInfo[];
  savTicket: { id: number; reference: string; statut: string } | null;
};

/** GET /installations/:id */
export type InstallationDetail = InstallationListe & {
  noteAttribution: string | null;
  relanceLe: string | null;
  evenements: { id: number; type: string; message: string; createdAt: string; user: Personne }[];
  signalements: Signalement[];
  photos: (FichierInfo & { installationEtape: Etape | null })[];
  pvFichier: FichierInfo | null;
};

/** GET /installations/compteurs */
export type CompteursInstallations = {
  parEtape: Record<Etape, number>;
  enRetard: number;
  alerteLivraison: number;
  pvAVerifier: number;
  signalementsOuverts: number;
};

/** GET /installations/installateurs */
export type Installateur = {
  id: number;
  nom: string;
  specialite: string | null;
  telephone: string | null;
  aUnCompte: boolean;
  noteMoyenne: number | null;
  nbNotes: number;
  missionsEnCours: number;
};

export const SIGNALEMENT_TYPES: Record<Signalement["type"], string> = {
  RESERVE: "Réserve",
  RETARD: "Retard",
  INCIDENT: "Incident",
};

/** Office actions allowed at a step — same rules as the API (installations.service.ts). */
export function actionsInstallation(
  i: Pick<InstallationDetail, "etape" | "dateProposee" | "pvAVerifier" | "sousTraitant">,
) {
  return {
    attribuer: i.etape === "DEVIS_SIGNE" || i.etape === "INSTALLATEUR_PROPOSE",
    relancer:
      !!i.sousTraitant?.userId && !["DEVIS_SIGNE", "TERMINEE", "CLOTUREE"].includes(i.etape),
    accepterDate: !!i.dateProposee && (i.etape === "MISSION_ACCEPTEE" || i.etape === "LIVRAISON"),
    verifierPv: i.pvAVerifier && i.etape === "FINITIONS",
    cloturer: i.etape === "TERMINEE",
  };
}
