import type { NomIcone } from "./Icone";

export type Part = "commercial" | "chantier" | "suivi" | "neutre";

/** First part of the address → section group and icon (« /devis/12 » → commercial, devis). */
const CHEMINS: Record<string, { part: Part; icone: NomIcone }> = {
  "": { part: "neutre", icone: "home" },
  index: { part: "neutre", icone: "home" },
  portail: { part: "neutre", icone: "home" },
  prospects: { part: "commercial", icone: "chatbubbles" },
  "prospects-terrain": { part: "commercial", icone: "chatbubbles" },
  devis: { part: "commercial", icone: "document-text" },
  clients: { part: "commercial", icone: "people" },
  catalogue: { part: "commercial", icone: "grid" },
  chantiers: { part: "chantier", icone: "construct" },
  planning: { part: "chantier", icone: "calendar" },
  validation: { part: "chantier", icone: "checkmark-done" },
  heures: { part: "chantier", icone: "time" },
  photos: { part: "chantier", icone: "images" },
  livraisons: { part: "chantier", icone: "construct" },
  missions: { part: "chantier", icone: "construct" },
  installations: { part: "chantier", icone: "construct" },
  envois: { part: "chantier", icone: "time" },
  factures: { part: "suivi", icone: "receipt" },
  depenses: { part: "suivi", icone: "receipt" },
  sav: { part: "suivi", icone: "build" },
  notifications: { part: "neutre", icone: "notifications" },
  profile: { part: "neutre", icone: "person-circle" },
  profil: { part: "neutre", icone: "person-circle" },
  utilisateurs: { part: "neutre", icone: "people" },
  admin: { part: "neutre", icone: "checkmark-done" },
};

/** Section of an address (groups « (tabs) » removed). */
export function rubriqueDeChemin(chemin: string): { part: Part; icone: NomIcone } {
  const premier = chemin.split("/").filter((s) => s && !s.startsWith("("))[0] ?? "";
  return CHEMINS[premier] ?? { part: "neutre", icone: "home" };
}
