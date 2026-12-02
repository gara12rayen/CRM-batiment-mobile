/**
 * Comment thread of a task (partie 3).
 * API: GET/POST /chantiers/:chantierId/taches/:tacheId/commentaires (office and chef)
 *      GET/POST /portail/sous-traitant/taches/:tacheId/commentaires (sous-traitant)
 * The API answers the oldest first; POST { texte } (1 to 2000 characters).
 */
export type Commentaire = {
  id: number;
  texte: string;
  createdAt: string;
  auteur: { id: number; nom: string; prenom: string | null; role: string } | null;
};

/** Which route: the office / chef one (with the job site) or the sous-traitant portal. */
export type CibleCommentaires =
  | { mode: "chantier"; chantierId: number; tacheId: number }
  | { mode: "portail"; tacheId: number };

export const TEXTE_MAX = 2000;

const ROLE_COURT: Record<string, string> = {
  SOUS_TRAITANT: "sous-traitant",
  CHEF_CHANTIER: "chef",
  ADMIN: "bureau",
  ASSISTANTE: "bureau",
  TECHNICO: "bureau",
};

/** « Karim Benali (chef) », « Moi » for the user's own comments. */
export function nomAuteur(c: Pick<Commentaire, "auteur">, moiId?: number | null): string {
  if (!c.auteur) return "Compte supprimé";
  if (moiId && c.auteur.id === moiId) return "Moi";
  const nom = [c.auteur.prenom, c.auteur.nom].filter(Boolean).join(" ").trim() || "Utilisateur";
  const role = ROLE_COURT[c.auteur.role];
  return role ? `${nom} (${role})` : nom;
}

/** Error to show under the field, or null when the text can be sent. */
export function erreurTexte(texte: string): string | null {
  const t = texte.trim();
  if (!t) return "Écrivez un commentaire.";
  if (t.length > TEXTE_MAX) return `${TEXTE_MAX} caractères au maximum.`;
  return null;
}

/** Oldest first, whatever the order received (comments kept offline are added at the end). */
export const trier = (liste: Commentaire[]) =>
  [...liste].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);

/** « 02/12 à 09:35 » (day and time, French). */
export function dateCourte(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} à ${p(d.getHours())}:${p(d.getMinutes())}`;
}
