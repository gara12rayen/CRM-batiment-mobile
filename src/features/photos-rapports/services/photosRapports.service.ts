import { apiClient, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { postMultipart } from "@/core/api/multipart";
import { enregistrerExecuteur } from "@/core/offline/fileEnvoi";
import type { MesPhotos, PhotoMoment, PhotoStatut, PhotosReponse, RapportChantier } from "../models/PhotosRapports";

const base = (chantierId: number) => `${apiEndpoints.chantiers}/${chantierId}`;

export const listPhotos = (chantierId: number, statut?: PhotoStatut) =>
  apiRequest<PhotosReponse>(`${base(chantierId)}/photos${statut ? `?statut=${statut}` : ""}`);
export const listRapports = (chantierId: number) => apiRequest<RapportChantier[]>(`${base(chantierId)}/rapports`);

// ── validation by the chef (or the office) ─────────────────────────────────

/** Validated photos become visible to the client. */
export async function validerPhotos(chantierId: number, ids: number[]) {
  await apiClient.post(`${base(chantierId)}/photos/valider`, { ids });
}

/** Never shown to the client; the reason is shown to the sous-traitant. */
export async function masquerPhotos(chantierId: number, ids: number[], motif: string) {
  await apiClient.post(`${base(chantierId)}/photos/masquer`, { ids, motif });
}

/** Validating applies the progress declared in the report to its task. */
export async function validerRapport(id: number) {
  await apiClient.post(`${apiEndpoints.rapports}/${id}/valider`, {});
}

/** Sent back to the sous-traitant with what is to be redone (comment required). */
export async function renvoyerRapport(id: number, commentaire: string) {
  await apiClient.post(`${apiEndpoints.rapports}/${id}/rejeter`, { commentaire });
}

// ── sous-traitant (his portal) ─────────────────────────────────────────────

const portail = `${apiEndpoints.portailSousTraitant}/photos`;

export const listMesPhotos = (mois: string) => apiRequest<MesPhotos>(`${portail}?mois=${mois}`);

/** Only a photo not validated yet (a validated one may already be shown to the client). */
export async function supprimerMaPhoto(id: number) {
  await apiClient.delete(`${portail}/${id}`);
}

export async function supprimerPhoto(chantierId: number, id: number) {
  await apiClient.delete(`${base(chantierId)}/photos/${id}`);
}

export async function supprimerRapport(chantierId: number, id: number) {
  await apiClient.delete(`${base(chantierId)}/rapports/${id}`);
}

export type PhotosPayload = { chantierId: number; tacheId: number; moment: PhotoMoment; commentaire?: string };
export type RapportPayload = { chantierId: number; tacheId?: number; contenu: string };

// Sent now or later by the field queue (same code both times)
enregistrerExecuteur("PHOTOS_CHANTIER", async (e) => {
  const p = e.payload as PhotosPayload;
  await postMultipart(`${base(p.chantierId)}/photos`, { tacheId: p.tacheId, moment: p.moment, commentaire: p.commentaire }, e.fichiers.map((fichier) => ({ champ: "photos", fichier })), e.cle, 120_000);
});

enregistrerExecuteur("PHOTOS_PORTAIL", async (e) => {
  const p = e.payload as PhotosPayload;
  await postMultipart(portail, { tacheId: p.tacheId, moment: p.moment, commentaire: p.commentaire }, e.fichiers.map((fichier) => ({ champ: "photos", fichier })), e.cle, 120_000);
});

enregistrerExecuteur("RAPPORT_CHANTIER", async (e) => {
  const p = e.payload as RapportPayload;
  await postMultipart(`${base(p.chantierId)}/rapports`, { tacheId: p.tacheId, contenu: p.contenu }, e.fichiers.map((fichier) => ({ champ: "photos", fichier })), e.cle, 120_000);
});
