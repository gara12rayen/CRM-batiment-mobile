export type TicketStatut = "OUVERT" | "EN_COURS" | "RESOLU" | "FERME";
export type TicketPriorite = "BASSE" | "NORMALE" | "HAUTE" | "URGENTE";

export const STATUTS: TicketStatut[] = ["OUVERT", "EN_COURS", "RESOLU", "FERME"];
export const PRIORITES: TicketPriorite[] = ["BASSE", "NORMALE", "HAUTE", "URGENTE"];

export type Note = { id: string; date: string; auteur: string; texte: string };
export type Action = { id: string; date: string; texte: string };

export type Ticket = {
  id: string;
  reference: string;
  titre: string;
  client: string;
  chantier: string;
  description: string;
  statut: TicketStatut;
  priorite: TicketPriorite;
  notes: Note[];
  historique: Action[];
};

// Ordre des statuts (CDC partie 2): jusqu'à résolu, puis fermé
export const STATUTS_SUIVANTS: Record<TicketStatut, TicketStatut[]> = {
  OUVERT: ["EN_COURS"],
  EN_COURS: ["RESOLU"],
  RESOLU: ["FERME", "EN_COURS"],
  FERME: [],
};