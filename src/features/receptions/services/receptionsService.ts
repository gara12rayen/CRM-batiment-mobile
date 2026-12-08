
import { apiRequest } from "@/core/api/api-client";

import type {
  Commande,
  ReceptionInput,
} from "../models/Commande";

export type SelectedReceptionFile = {
  uri: string;
  name: string;
  mimeType?: string | null;
};

export type CommandeResume = {
  id: number;
  reference: string;
  dateLivraisonPrevue: string | null;
  statutLivraison: string;
  fournisseur: {
    id: number;
    nom: string;
  };
  chantier: {
    id: number;
    reference: string;
  } | null;
};

export type CreateReceptionResponse = {
  receptionId: number;
  payload?: unknown;
};

type PaginatedResponse<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

// Récupérer toutes les commandes accessibles à l'installateur.
export async function getCommandes(): Promise<CommandeResume[]> {
  const limit = 100;
  let page = 1;
  let totalPages = 1;

  const commandes: CommandeResume[] = [];

  do {
    const response = await apiRequest<
      PaginatedResponse<CommandeResume>
    >(`commandes-fournisseur?page=${page}&limit=${limit}`);

    commandes.push(...response.data);

    totalPages = response.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return commandes;
}

// Récupérer le détail d'une commande.
export async function getCommandeById(
  commandeId: number,
): Promise<Commande> {
  return apiRequest<Commande>(
    `commandes-fournisseur/${commandeId}`,
  );
}

// Enregistrer la réception d'une commande.
export async function createReception(
  commandeId: number,
  reception: ReceptionInput,
): Promise<CreateReceptionResponse> {
  return apiRequest<CreateReceptionResponse>(
    `commandes-fournisseur/${commandeId}/receptions`,
    {
      method: "POST",
      body: JSON.stringify(reception),
    },
  );
}

// Ajouter un bon de livraison ou une photo à une réception.
export async function uploadReceptionFile(
  receptionId: number,
  file: SelectedReceptionFile,
  latitude?: number,
  longitude?: number,
): Promise<unknown> {
  const formData = new FormData();

  formData.append(
    "fichier",
    {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || "application/pdf",
    } as unknown as Blob,
  );

  if (latitude !== undefined) {
    formData.append("latitude", String(latitude));
  }

  if (longitude !== undefined) {
    formData.append("longitude", String(longitude));
  }

  return apiRequest<unknown>(
    `receptions/${receptionId}/fichiers`,
    {
      method: "POST",
      body: formData,
    },
  );
}
