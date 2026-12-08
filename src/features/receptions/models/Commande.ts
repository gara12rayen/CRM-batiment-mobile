
export type EcartType =
  | "MANQUANT"
  | "EN_TROP"
  | "INCONNU"
  | "ABIME";

export type ReceptionControle =
  | "A_VERIFIER"
  | "SANS_ECART"
  | "ACCEPTEE"
  | "REFUSEE";

export type CommandeStatut =
  | "CREEE"
  | "ENVOYEE"
  | "EXPEDIEE"
  | "PARTIELLE"
  | "RECUE"
  | "CLOTUREE"
  | "ANNULEE";

export type CommandeLigne = {
  id: number;
  materiauId: number | null;
  materiauNom: string;
  quantite: number;
  quantiteRecue: number;
  unite: string;
};

export type ReceptionLigne = {
  id: number;
  ligneCommandeId: number;
  quantite: number;
};

export type ReceptionEcart = {
  id: number;
  type: EcartType;
  ligneCommandeId: number | null;
  libelle: string;
  quantite: number | null;
  commentaire: string | null;
};

export type Reception = {
  id: number;
  dateReception: string;
  statutControle: ReceptionControle;
  notes: string | null;
  lignes: ReceptionLigne[];
  ecarts: ReceptionEcart[];
};

export type Commande = {
  id: number;
  reference: string;
  dateLivraisonPrevue: string | null;
  statutLivraison: CommandeStatut;

  fournisseur: {
    id: number;
    nom: string;
  };

  chantier: {
    id: number;
    reference: string;
    adresse: string;
  } | null;

  lignes: CommandeLigne[];
  receptions: Reception[];
};

export type ReceptionEcartInput = {
  type: EcartType;
  ligneId?: number;
  libelle: string;
  quantite?: number;
  commentaire?: string | null;
};

export type ReceptionInput = {
  lignes: {
    ligneId: number;
    quantite: number;
  }[];

  ecarts: ReceptionEcartInput[];
  notes?: string | null;
};
