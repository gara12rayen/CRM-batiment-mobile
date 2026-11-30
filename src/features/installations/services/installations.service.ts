import { apiClient, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { Page } from "@/features/demandes/models/Demande";
import type {
  CompteursInstallations,
  Etape,
  InstallationDetail,
  InstallationListe,
  Installateur,
} from "../models/Installation";

const base = apiEndpoints.installations;

/** Late ones and delivery alerts first (API order). No filter = all. */
export function listInstallations(filtre: { etape?: Etape; enRetard?: boolean } = {}, page = 1) {
  const q = [
    `page=${page}`,
    "limit=50",
    filtre.etape ? `etape=${filtre.etape}` : null,
    filtre.enRetard ? "enRetard=true" : null,
  ].filter(Boolean);
  return apiRequest<Page<InstallationListe>>(`${base}?${q.join("&")}`);
}

export const getCompteursInstallations = () =>
  apiRequest<CompteursInstallations>(`${base}/compteurs`);
export const getInstallation = (id: number) => apiRequest<InstallationDetail>(`${base}/${id}`);
export const listInstallateurs = () => apiRequest<Installateur[]>(`${base}/installateurs`);

/** Propose the mission to an installer (note and wished date optional; date « 2026-11-25 »). */
export async function attribuerInstallateur(
  id: number,
  corps: { sousTraitantId: number; note?: string | null; dateSouhaitee?: string },
): Promise<void> {
  await apiClient.post(`${base}/${id}/attribuer`, corps);
}

/** Simple actions without a body (the API checks the step). */
export type ActionSimple = "relancer" | "dates/accepter" | "pv/valider" | "cloturer";

export async function actionInstallation(id: number, action: ActionSimple): Promise<void> {
  await apiClient.post(`${base}/${id}/${action}`);
}

export async function rejeterPv(id: number, motif: string): Promise<void> {
  await apiClient.post(`${base}/${id}/pv/rejeter`, { motif });
}

export async function traiterSignalement(id: number, signalementId: number): Promise<void> {
  await apiClient.post(`${base}/${id}/signalements/${signalementId}/traiter`);
}

/** Turns a report into a SAV ticket of the job site (the report is then linked to it). */
export async function signalementEnSav(id: number, signalementId: number): Promise<void> {
  await apiClient.post(`${base}/${id}/signalements/${signalementId}/sav`);
}
