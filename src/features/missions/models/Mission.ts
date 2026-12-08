
export type MissionStatus =
  | "proposed"
  | "accepted"
  | "completed"
  | "unassigned";

export type MissionActionStatus = "accepted" | "refused";

export type MissionArticle = {
  id: number;
  name: string;
  quantity: number;
  description?: string;
};

export type Mission = {
  id: number;
  reference: string;

  clientName: string;
  clientPhone?: string;

  chantierAddress: string;

  articles: MissionArticle[];

  desiredDate?: string;
  proposedDate?: string;
  confirmedDate?: string;

  status: MissionStatus;

  noteAttribution?: string;
};
