import { apiClient, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { enteteIdempotence } from "@/core/api/idempotency";
import type { Page } from "@/features/demandes/models/Demande";
import type { MesPointages, Pointage } from "../models/Pointage";

const portail = `${apiEndpoints.portailSousTraitant}/pointages`;

// ── sous-traitant (his portal) ─────────────────────────────────────────────

export const getMesPointages = (mois: string) =>
  apiRequest<MesPointages>(`${portail}?mois=${mois}`);

export type NouveauPointage = {
  chantierId: number;
  date: string;
  heures: number;
  commentaire?: string | null;
};

export async function pointer(corps: NouveauPointage, cle: string): Promise<void> {
  await apiClient.post(portail, corps, { headers: enteteIdempotence(cle) });
}

/** Only hours not validated yet. */
export async function supprimerPointage(id: number): Promise<void> {
  await apiClient.delete(`${portail}/${id}`);
}

// ── chef / office (validation) ────────────────────────────────────────────

export const listPointagesAValider = () =>
  apiRequest<Page<Pointage> & { totaux: { soumis: number } }>(
    `${apiEndpoints.pointages}?statut=SOUMIS&limit=100`,
  );

export async function validerPointages(ids: number[]): Promise<void> {
  await apiClient.post(`${apiEndpoints.pointages}/valider`, { ids });
}

export async function refuserPointage(id: number, motif: string): Promise<void> {
  await apiClient.post(`${apiEndpoints.pointages}/${id}/refuser`, { motif });
}
