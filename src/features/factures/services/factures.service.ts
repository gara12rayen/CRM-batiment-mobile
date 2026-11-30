import { apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { Page } from "@/features/demandes/models/Demande";
import { ouvrirPdfApi } from "@/shared/media/media.service";
import type { FactureDetail, FactureListe, FactureStatut } from "../models/Facture";

export const PAR_PAGE = 50;

/** Newest first; search on the number, the quote number or the client's name. */
export function listFactures(filtre: { statuts: FactureStatut[]; recherche: string }, page = 1) {
  const q = new URLSearchParams({ page: String(page), limit: String(PAR_PAGE) });
  if (filtre.statuts.length) q.set("statuts", filtre.statuts.join(","));
  if (filtre.recherche.trim()) q.set("search", filtre.recherche.trim());
  return apiRequest<Page<FactureListe>>(`${apiEndpoints.factures}?${q.toString()}`);
}

export const getFacture = (id: number) =>
  apiRequest<FactureDetail>(`${apiEndpoints.factures}/${id}`);

export const ouvrirPdfFacture = (id: number, reference: string | null) =>
  ouvrirPdfApi(
    `${apiEndpoints.factures}/${id}/pdf`,
    reference ?? `facture-${id}`,
    `Facture ${reference ?? ""}`.trim(),
  );
