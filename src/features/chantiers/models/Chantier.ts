export type ChantierStatut =
  | "PLANIFIE"
  | "EN_COURS"
  | "SUSPENDU"
  | "CLOTURE"
  | "ANNULE";

export type Chantier = {
  id: number;
  reference: string;
  adresse: string;
  statut: ChantierStatut;
  dateDebut: string | null;
  dateFin: string | null;
  client: {
    nom: string;
  } | null;
  chefChantier: {
    nom: string;
    prenom: string;
    telephone: string | null;
  } | null;
  avancement: number;
  mesTaches: number;
};

export type ChantierTache = {
  id: number;
  libelle: string;
  description: string | null;
  statut: string;
  avancement: number;
  dateDebut: string | null;
  dateFin: string | null;
  commentaire: string | null;
  affecteeAMoi: boolean;
  checklist: {
    id: number;
    libelle: string;
    fait: boolean;
  }[];
};

export type ChantierDetail = {
  id: number;
  reference: string;
  adresse: string;
  description: string | null;
  statut: ChantierStatut;
  dateDebut: string | null;
  dateFin: string | null;
  client: {
    nom: string;
  } | null;
  chefChantier: {
    nom: string;
    prenom: string;
    telephone: string | null;
    email: string | null;
  } | null;
  taches: ChantierTache[];
  avancement: number;
};

