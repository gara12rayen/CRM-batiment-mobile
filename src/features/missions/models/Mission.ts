
export type MissionStatus =
  | "proposed"
  | "accepted"
  | "refused";

export type MissionArticle = {
  id: string;
  name: string;
  quantity: number;
  description?: string;
};

export type Mission = {
  id: string;
  reference: string;

  // Informations client
  clientName: string;
  clientPhone?: string;

  // Adresse du chantier
  chantierAddress: string;
  city: string;

  // Articles à installer (sans prix)
  articles: MissionArticle[];

  // Dates souhaitées
  desiredStartDate: string;
  desiredEndDate: string;

  // Statut de la mission
  status: MissionStatus;

  // Motif obligatoire si la mission est refusée
  refusalReason?: string;
};
