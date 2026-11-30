/** Account as returned by GET /users (ADMIN only). */
export type Utilisateur = {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: string;
  telephone: string | null;
  actif: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type PageUtilisateurs = {
  data: Utilisateur[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

/** POST /users/:id/reset-password — the temporary password comes back only outside production. */
export type ResultatReinitialisation = {
  emailSent: boolean;
  temporaryPassword?: string;
};

export const ROLE_LIBELLES: Record<string, string> = {
  ADMIN: "Administrateur",
  TECHNICO: "Technico-commercial",
  ASSISTANTE: "Assistante",
  CHEF_CHANTIER: "Chef de chantier",
  SOUS_TRAITANT: "Sous-traitant",
  FOURNISSEUR: "Fournisseur",
};

export const roleLibelle = (role: string) => ROLE_LIBELLES[role] ?? role;

export const nomComplet = (u: Pick<Utilisateur, "prenom" | "nom">) => `${u.prenom} ${u.nom}`.trim();

export function dateCourte(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
