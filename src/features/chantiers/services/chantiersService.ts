import { apiRequest } from "@/core/api/api-client";

import type { Chantier, ChantierDetail } from "../models/Chantier";

export async function getChantiers(): Promise<Chantier[]> {
  return apiRequest<Chantier[]>("portail/sous-traitant/chantiers");
}

export async function getChantierById(
  id: number,
): Promise<ChantierDetail> {
  return apiRequest<ChantierDetail>(
    `portail/sous-traitant/chantiers/${id}`,
  );
}
