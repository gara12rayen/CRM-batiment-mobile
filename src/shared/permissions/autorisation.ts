/**
 * Device permissions (partie 1): one explanation per access, one error type for a refusal.
 * A refusal is NOT a network error (status 0 of ApiError means « no network » for the
 * offline queue), so it has its own class.
 */
export type TypeAutorisation = "camera" | "photos" | "micro" | "position" | "notifications";

export const TEXTES_AUTORISATION: Record<TypeAutorisation, { titre: string; pourquoi: string }> = {
  camera: {
    titre: "Appareil photo",
    pourquoi:
      "pour photographier le chantier, lire le QR code d’un devis et scanner les documents signés.",
  },
  photos: {
    titre: "Photos",
    pourquoi: "pour joindre des photos déjà prises (devis, chantier, SAV).",
  },
  micro: {
    titre: "Micro",
    pourquoi: "pour dicter une note vocale ou la description des travaux.",
  },
  position: {
    titre: "Position",
    pourquoi: "pour enregistrer le lieu d’une signature et proposer l’itinéraire.",
  },
  notifications: {
    titre: "Notifications",
    pourquoi: "pour être prévenu des devis signés, des tâches et des tickets SAV.",
  },
};

export class AutorisationRefuseeError extends Error {
  constructor(public readonly type: TypeAutorisation) {
    super(
      `Accès « ${TEXTES_AUTORISATION[type].titre} » refusé : autorisez-le dans les réglages du téléphone.`,
    );
    this.name = "AutorisationRefuseeError";
  }
}
