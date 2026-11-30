import { apiRequest } from "@/core/api/api-client";

import type {
  Disponibilite,
  CreateDisponibiliteDto,
} from "../models/Disponibilite";

export async function getDisponibilites(): Promise<Disponibilite[]> {
  return apiRequest<Disponibilite[]>(
    "portail/sous-traitant/disponibilites",
  );
}

export async function ajouterDisponibilite(
  data: CreateDisponibiliteDto,
): Promise<Disponibilite> {
  return apiRequest<Disponibilite>(
    "portail/sous-traitant/disponibilites",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function supprimerDisponibilite(
  id: number,
): Promise<void> {
  return apiRequest<void>(
    `portail/sous-traitant/disponibilites/${id}`,
    {
      method: "DELETE",
    },
  );
}