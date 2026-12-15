import { usersMock } from "./users.mock";
import { Utilisateur } from "./types";

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

// Mocks en mémoire. Mn b3d: apiClient.get / patch / post
let store: Utilisateur[] = usersMock.map((u) => ({ ...u }));

export async function getUsers(): Promise<Utilisateur[]> {
  await wait();
  return store.map((u) => ({ ...u }));
}

export async function changerActivation(id: string, actif: boolean): Promise<Utilisateur> {
  await wait();
  const u = store.find((x) => x.id === id);
  if (!u) throw new Error("Utilisateur introuvable");
  // Règle de sécurité: on ne désactive pas le dernier admin actif
  if (!actif && u.role === "ADMIN") {
    const adminsActifs = store.filter((x) => x.role === "ADMIN" && x.actif).length;
    if (adminsActifs <= 1) {
      throw new Error("Impossible de désactiver le dernier administrateur actif.");
    }
  }
  u.actif = actif;
  return { ...u };
}

export async function reinitialiserMotDePasse(id: string): Promise<string> {
  await wait();
  const u = store.find((x) => x.id === id);
  if (!u) throw new Error("Utilisateur introuvable");
  // mn b3d: POST /users/:id/reset-password (email envoyé à l'utilisateur)
  return `Un lien de réinitialisation a été envoyé à ${u.email}.`;
}