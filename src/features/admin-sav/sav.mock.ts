import { Ticket } from "./types";

export const ticketsMock: Ticket[] = [
  {
    id: "t1", reference: "SAV-0001", titre: "Fuite sous l'évier", client: "M. Alaoui",
    chantier: "Villa Alaoui", description: "Fuite constatée 2 jours après la pose.",
    statut: "OUVERT", priorite: "HAUTE", notes: [],
    historique: [{ id: "h1", date: "10/11/2026", texte: "Ticket créé par le chef de chantier" }],
  },
  {
    id: "t2", reference: "SAV-0002", titre: "Carreau fissuré", client: "Mme Benani",
    chantier: "Cuisine Benani", description: "Un carreau fissuré près de la porte.",
    statut: "EN_COURS", priorite: "NORMALE",
    notes: [{ id: "n1", date: "12/11/2026", auteur: "Admin", texte: "Intervention prévue jeudi." }],
    historique: [
      { id: "h1", date: "11/11/2026", texte: "Ticket créé par le client" },
      { id: "h2", date: "12/11/2026", texte: "Statut : OUVERT → EN_COURS" },
    ],
  },
  {
    id: "t3", reference: "SAV-0003", titre: "Peinture écaillée", client: "Société Atlas",
    chantier: "Façade Atlas", description: "Peinture qui s'écaille sur la façade nord.",
    statut: "RESOLU", priorite: "BASSE", notes: [],
    historique: [{ id: "h1", date: "05/11/2026", texte: "Ticket créé" }],
  },
];