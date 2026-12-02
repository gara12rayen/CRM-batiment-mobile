import type {
  Etape,
  LivraisonInstallation,
  Signalement,
} from "@/features/installations/models/Installation";

/**
 * « Mes missions » of the installer (a sous-traitant with an account, GET /installateur/missions).
 * He sees the works without any price, the dates, the deliveries and the PV of HIS missions.
 */
export type FiltreMission = "PROPOSEES" | "EN_COURS" | "TERMINEES";

export const FILTRES_MISSION: { cle: FiltreMission; label: string }[] = [
  { cle: "PROPOSEES", label: "Proposées" },
  { cle: "EN_COURS", label: "En cours" },
  { cle: "TERMINEES", label: "Terminées" },
];

/** A delivery of the job site, with its lines (no price). */
export type LivraisonMission = LivraisonInstallation & {
  lignes: {
    id: number;
    materiauNom: string;
    quantite: number;
    quantiteRecue: number;
    unite: string;
  }[];
};

export type Mission = {
  id: number;
  reference: string;
  etape: Etape;
  dateSouhaitee: string | null;
  dateProposee: string | null;
  dateConfirmee: string | null;
  noteAttribution: string | null;
  pvAVerifier: boolean;
  enRetard: boolean;
  alerteLivraison: boolean;
  chantier: {
    id: number;
    reference: string;
    adresse: string;
    client: {
      nom: string;
      prenom: string | null;
      contactNom: string | null;
      telephone: string | null;
    };
  };
  devis: {
    id: number;
    reference: string;
    lignes: {
      id: number;
      description: string;
      quantite: number;
      unite: string;
      prestation: { nom: string } | null;
    }[];
  } | null;
  livraisons: LivraisonMission[];
};

/** GET /installateur/missions/:id */
export type MissionDetail = Mission & {
  evenements: { id: number; type: string; message: string; createdAt: string }[];
  signalements: Omit<Signalement, "auteur">[];
  photos: { id: number; nom: string; mime: string; installationEtape: Etape | null }[];
};

/** Steps where the installer sends photos, and the step that follows (API: installation-rules). */
export const ETAPES_PHOTOS: Etape[] = ["LIVRAISON", "POSE", "FINITIONS"];

export function etapeSuivante(etape: Etape): "POSE" | "FINITIONS" | null {
  if (etape === "LIVRAISON") return "POSE";
  if (etape === "POSE") return "FINITIONS";
  return null;
}

const jour = (d: string | null) => (d ? d.slice(0, 10) : null);

/** What the installer may do at this step — same rules as installateur.service.ts. */
export function actionsMission(
  m: Pick<Mission, "etape" | "dateSouhaitee" | "dateConfirmee" | "pvAVerifier">,
) {
  const planifiable = m.etape === "MISSION_ACCEPTEE" || m.etape === "LIVRAISON";
  return {
    repondre: m.etape === "INSTALLATEUR_PROPOSE",
    /** The office wished a date that is not the confirmed one yet */
    confirmerDate:
      planifiable && !!m.dateSouhaitee && jour(m.dateSouhaitee) !== jour(m.dateConfirmee),
    proposerDate: planifiable,
    photos: ETAPES_PHOTOS.includes(m.etape),
    avancer: etapeSuivante(m.etape),
    /** Card « PV de fin de travaux » (the signed PV itself is handled by the office) */
    infoPv: ["FINITIONS", "TERMINEE", "CLOTUREE"].includes(m.etape),
    signaler: ["MISSION_ACCEPTEE", "LIVRAISON", "POSE", "FINITIONS", "TERMINEE"].includes(m.etape),
  };
}

/** Planning in one sentence: confirmed date, my pending proposal, or the date wished by the office. */
export function resumePlanning(
  m: Pick<Mission, "dateSouhaitee" | "dateProposee" | "dateConfirmee">,
  format: (d: string) => string,
): string {
  if (m.dateProposee) return `Votre date du ${format(m.dateProposee)} attend l’accord du bureau.`;
  if (m.dateConfirmee) return `Installation confirmée le ${format(m.dateConfirmee)}.`;
  if (m.dateSouhaitee)
    return `Le bureau souhaite le ${format(m.dateSouhaitee)} : confirmez ou proposez une autre date.`;
  return "Aucune date pour l’instant : proposez-en une.";
}

/** A proposed day (« 2026-12-03 ») must exist and not be in the past. */
export function messageDateProposee(
  jourIso: string | null | undefined,
  aujourdhui: string,
): string | null {
  if (jourIso === undefined) return "Date invalide (JJ/MM/AAAA).";
  if (jourIso === null) return "Indiquez une date.";
  if (jourIso < aujourdhui) return "La date ne peut pas être passée.";
  return null;
}
