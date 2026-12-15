export type Role = "ADMIN" | "TECHNICO" | "ASSISTANTE" | "CHEF_CHANTIER" | "SOUS_TRAITANT";

export type Utilisateur = {
  id: string;
  nom: string;
  email: string;
  role: Role;
  actif: boolean;
  derniereConnexion: string;
};

export const LABELS_ROLE: Record<Role, string> = {
  ADMIN: "Administrateur",
  TECHNICO: "Technico-commercial",
  ASSISTANTE: "Assistante administrative",
  CHEF_CHANTIER: "Chef de chantier",
  SOUS_TRAITANT: "Sous-traitant",
};