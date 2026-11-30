import { apiEndpoints } from "@/core/api/api-endpoints";
import { ouvrirPdfApi } from "@/shared/media/media.service";

/**
 * PDF of a quote (GET /devis/:id/pdf — sale prices only, with the verification QR code):
 * downloaded with the token, then the system viewer / share sheet (a new tab on the web).
 */
export const ouvrirPdfDevis = (id: number, reference: string) =>
  ouvrirPdfApi(`${apiEndpoints.devis}/${id}/pdf`, reference || `devis-${id}`, `Devis ${reference}`);
