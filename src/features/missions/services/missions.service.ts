import { apiClient, ApiError, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { postMultipart } from "@/core/api/multipart";
import type { Page } from "@/features/demandes/models/Demande";
import type { FichierLocal } from "@/shared/media/media.service";
import type { Position } from "@/shared/scan/useEnvoiScan";
import type { FiltreMission, Mission, MissionDetail } from "../models/Mission";

const base = `${apiEndpoints.installateur}/missions`;

export const listMissions = (filtre: FiltreMission, page = 1) =>
  apiRequest<Page<Mission>>(`${base}?filtre=${filtre}&page=${page}&limit=50`);

/**
 * Missions to answer and in progress (for the portal shortcut). null: this account has no
 * installer record (404) — a sous-traitant who only works on job sites.
 */
export async function compterMissions(): Promise<{ proposees: number; enCours: number } | null> {
  try {
    const [p, c] = await Promise.all([
      apiRequest<Page<Mission>>(`${base}?filtre=PROPOSEES&limit=1`),
      apiRequest<Page<Mission>>(`${base}?filtre=EN_COURS&limit=1`),
    ]);
    return { proposees: p.meta.total, enCours: c.meta.total };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const getMission = (id: number) => apiRequest<MissionDetail>(`${base}/${id}`);

/** Actions without a body; the API answers with the updated mission. */
export type ActionMission = "accepter" | "dates/confirmer";

export async function actionMission(id: number, action: ActionMission): Promise<void> {
  await apiClient.post(`${base}/${id}/${action}`, {});
}

export async function refuserMission(id: number, motif: string): Promise<void> {
  await apiClient.post(`${base}/${id}/refuser`, { motif });
}

/** Another day (« 2026-12-03 »): waits for the office's agreement. */
export async function proposerDate(id: number, date: string): Promise<void> {
  await apiClient.post(`${base}/${id}/dates/proposer`, { date });
}

/** Photos of the step in progress (LIVRAISON, POSE, FINITIONS), with the place. */
export function envoyerPhotosEtape(
  id: number,
  etape: string,
  photos: FichierLocal[],
  position: Position,
  cle: string,
) {
  return postMultipart<unknown>(
    `${base}/${id}/etapes/${etape}/photos`,
    { latitude: position?.latitude, longitude: position?.longitude },
    photos.map((fichier) => ({ champ: "photos", fichier })),
    cle,
    120_000,
  );
}

export async function avancerMission(id: number, etape: "POSE" | "FINITIONS"): Promise<void> {
  await apiClient.post(`${base}/${id}/avancer`, { etape });
}

/** Reserve, delay or incident (the office is told; savDemande asks for a SAV ticket). */
export function signalerMission(
  id: number,
  corps: { type: "RESERVE" | "RETARD" | "INCIDENT"; description: string; savDemande: boolean },
  photos: FichierLocal[],
  cle: string,
) {
  return postMultipart<unknown>(
    `${base}/${id}/signalements`,
    corps,
    photos.map((fichier) => ({ champ: "photos", fichier })),
    cle,
    120_000,
  );
}
