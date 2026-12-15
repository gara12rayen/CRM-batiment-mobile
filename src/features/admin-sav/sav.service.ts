import { ticketsMock } from "./sav.mock";
import { STATUTS_SUIVANTS, Ticket, TicketPriorite, TicketStatut } from "./types";

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const aujourdhui = () => new Date().toLocaleDateString("fr-FR");

// Mocks en mémoire. Mn b3d: apiClient.get / patch / post
let store: Ticket[] = ticketsMock.map((t) => ({
  ...t, notes: [...t.notes], historique: [...t.historique],
}));

const copie = (t: Ticket): Ticket => ({ ...t, notes: [...t.notes], historique: [...t.historique] });

export async function getTickets(): Promise<Ticket[]> {
  await wait();
  return store.map(copie);
}

export async function getTicket(id: string): Promise<Ticket | undefined> {
  await wait(150);
  const t = store.find((x) => x.id === id);
  return t ? copie(t) : undefined;
}

export async function changerStatut(id: string, statut: TicketStatut): Promise<Ticket> {
  await wait();
  const t = store.find((x) => x.id === id);
  if (!t) throw new Error("Ticket introuvable");
  if (!STATUTS_SUIVANTS[t.statut].includes(statut)) {
    throw new Error("Changement de statut non autorisé.");
  }
  t.historique = [
    ...t.historique,
    { id: "h" + Date.now(), date: aujourdhui(), texte: `Statut : ${t.statut} → ${statut}` },
  ];
  t.statut = statut;
  return copie(t);
}

export async function changerPriorite(id: string, priorite: TicketPriorite): Promise<Ticket> {
  await wait();
  const t = store.find((x) => x.id === id);
  if (!t) throw new Error("Ticket introuvable");
  t.historique = [
    ...t.historique,
    { id: "h" + Date.now(), date: aujourdhui(), texte: `Priorité : ${t.priorite} → ${priorite}` },
  ];
  t.priorite = priorite;
  return copie(t);
}

export async function ajouterNote(id: string, texte: string): Promise<Ticket> {
  await wait();
  if (!texte.trim()) throw new Error("La note ne peut pas être vide.");
  const t = store.find((x) => x.id === id);
  if (!t) throw new Error("Ticket introuvable");
  t.notes = [...t.notes, { id: "n" + Date.now(), date: aujourdhui(), auteur: "Admin", texte: texte.trim() }];
  t.historique = [...t.historique, { id: "h" + Date.now(), date: aujourdhui(), texte: "Note ajoutée" }];
  return copie(t);
}