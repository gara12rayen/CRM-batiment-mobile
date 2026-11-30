export type Disponibilite = {
  id: number;
  dateDebut: string;
  dateFin: string;
  disponible: boolean;
  notes: string | null;
};

export type CreateDisponibiliteDto = {
  dateDebut: string;
  dateFin: string;
  disponible?: boolean;
  notes?: string | null;
};