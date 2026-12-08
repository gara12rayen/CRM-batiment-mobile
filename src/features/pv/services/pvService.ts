import { apiRequest } from "@/core/api/api-client";

import type {
  PvQrVerification,
  PvUploadResponse,
  SelectedPvPdf,
} from "../models/pv";

// Vérifier l'authenticité du QR code PV.
export async function verifyPvQr(
  contenu: string,
): Promise<PvQrVerification> {
  const query = new URLSearchParams({
    contenu: contenu.trim(),
  });

  return apiRequest<PvQrVerification>(
    `installateur/pv/verifier?${query.toString()}`,
  );
}

// Envoyer le PV signé au backend.
export async function uploadPv(
  missionId: number,
  pdf: SelectedPvPdf,
  qrContenu?: string,
): Promise<PvUploadResponse> {
  const formData = new FormData();

  formData.append(
    "fichier",
    {
      uri: pdf.uri,
      name: pdf.name,
      type: pdf.mimeType || "application/pdf",
    } as unknown as Blob,
  );

  if (qrContenu) {
    formData.append("qrContenu", qrContenu);
  }

  return apiRequest<PvUploadResponse>(
    `installateur/missions/${missionId}/pv`,
    {
      method: "POST",
      body: formData,
    },
  );
}
