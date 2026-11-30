import { apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { postMultipart } from "@/core/api/multipart";
import type { Page } from "@/features/demandes/models/Demande";
import type { FichierLocal } from "@/shared/media/media.service";
import { STATUTS_SCAN, type DevisResume, type VerificationQr } from "../models/DevisSigne";

/** The API checks the quote exists, the code is right and the version is the current one. */
export const verifierQr = (contenu: string) =>
  apiRequest<VerificationQr>(
    `${apiEndpoints.devis}/verifier-qr?contenu=${encodeURIComponent(contenu)}`,
  );

/** Fallback when the QR cannot be read: quotes waiting for a signature, searched by reference / client. */
export function rechercherDevisSignables(recherche: string) {
  const q = recherche.trim() ? `&search=${encodeURIComponent(recherche.trim())}` : "";
  return apiRequest<Page<DevisResume>>(
    `${apiEndpoints.devis}?statuts=${STATUTS_SCAN.join(",")}&limit=30${q}`,
  );
}

export const getDevisResume = (id: number) =>
  apiRequest<DevisResume>(`${apiEndpoints.devis}/${id}`);

/**
 * POST /devis/:id/signature-papier (multipart « fichier » + position) → SIGNE_PAPIER, the
 * ADMIN then checks it (Validations). Same key on a retry: stored once.
 */
export function deposerScanSigne(
  devisId: number,
  pdf: FichierLocal,
  position: { latitude: number; longitude: number } | null,
  cle: string,
) {
  return postMultipart<unknown>(
    `${apiEndpoints.devis}/${devisId}/signature-papier`,
    { latitude: position?.latitude, longitude: position?.longitude },
    [{ champ: "fichier", fichier: pdf }],
    cle,
    120_000,
  );
}
