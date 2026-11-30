import { apiClient, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { Page } from "@/features/demandes/models/Demande";
import type {
  DepenseAValider,
  DevisPapier,
  PreuveSignaturePapier,
  ReceptionAVerifier,
} from "../models/Validation";

// ── Signatures papier (ADMIN) ──
export const listSignaturesPapier = () =>
  apiRequest<Page<DevisPapier>>(`${apiEndpoints.devis}?statuts=SIGNE_PAPIER&limit=100`);

export const getPreuveSignature = (devisId: number) =>
  apiRequest<PreuveSignaturePapier>(`${apiEndpoints.devis}/${devisId}`);

export async function validerSignaturePapier(devisId: number): Promise<void> {
  await apiClient.post(`${apiEndpoints.devis}/${devisId}/signature-papier/valider`);
}

export async function rejeterSignaturePapier(devisId: number, motif: string): Promise<void> {
  await apiClient.post(`${apiEndpoints.devis}/${devisId}/signature-papier/rejeter`, { motif });
}

// ── Livraisons avec écarts ──
export const listLivraisonsAVerifier = () =>
  apiRequest<Page<ReceptionAVerifier>>(
    `${apiEndpoints.receptions}?statutControle=A_VERIFIER&limit=100`,
  );

export async function validerLivraison(id: number): Promise<void> {
  await apiClient.post(`${apiEndpoints.receptions}/${id}/valider`);
}

export async function refuserLivraison(id: number, motif: string): Promise<void> {
  await apiClient.post(`${apiEndpoints.receptions}/${id}/refuser`, { motif });
}

// ── Factures fournisseur (dépenses) ──
export const listDepensesAValider = () =>
  apiRequest<Page<DepenseAValider>>(`${apiEndpoints.depenses}?statut=BROUILLON&limit=100`);

export async function validerDepense(id: number): Promise<void> {
  await apiClient.post(`${apiEndpoints.depenses}/${id}/valider`);
}

export async function refuserDepense(id: number, motif: string): Promise<void> {
  await apiClient.post(`${apiEndpoints.depenses}/${id}/refuser`, { motif });
}
