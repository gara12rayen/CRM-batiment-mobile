import { Utilisateur } from "./types";

export const usersMock: Utilisateur[] = [
  { id: "u1", nom: "Admin Principal", email: "admin@crm.ma", role: "ADMIN", actif: true, derniereConnexion: "20/11/2026" },
  { id: "u2", nom: "Karim Technico", email: "karim@crm.ma", role: "TECHNICO", actif: true, derniereConnexion: "19/11/2026" },
  { id: "u3", nom: "Salma Assistante", email: "salma@crm.ma", role: "ASSISTANTE", actif: true, derniereConnexion: "18/11/2026" },
  { id: "u4", nom: "Youssef Chef", email: "youssef@crm.ma", role: "CHEF_CHANTIER", actif: false, derniereConnexion: "02/11/2026" },
  { id: "u5", nom: "Atlas Pose", email: "contact@atlaspose.ma", role: "SOUS_TRAITANT", actif: true, derniereConnexion: "15/11/2026" },
];