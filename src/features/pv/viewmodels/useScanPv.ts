import { useCallback, useEffect, useState } from "react";
import * as DocumentPicker from "expo-document-picker";

import { apiRequest } from "@/core/api/api-client";

import type {
  PvInstallation,
  PvQrVerification,
  PvUploadResponse,
  SelectedPvPdf,
} from "../models/pv";

import { uploadPv, verifyPvQr } from "../services/pvService";

export function useScanPv(missionId: number) {
  const [installation, setInstallation] =
    useState<PvInstallation | null>(null);

  const [qrVerification, setQrVerification] =
    useState<PvQrVerification | null>(null);

  const [qrContent, setQrContent] = useState<string | null>(null);
  const [selectedPdf, setSelectedPdf] =
    useState<SelectedPvPdf | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [withoutQr, setWithoutQr] = useState(false);

  const loadInstallation = useCallback(async () => {
    try {
      setError(null);

      const result = await apiRequest<PvInstallation>(
        `installateur/missions/${missionId}`,
      );

      setInstallation(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger la mission.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [missionId]);

  useEffect(() => {
    loadInstallation();
  }, [loadInstallation]);

  const handleScan = async (data: string) => {
    if (isVerifying || qrVerification || withoutQr) return;

    try {
      setIsVerifying(true);
      setError(null);

      const result = await verifyPvQr(data);

      setQrContent(data);
      setQrVerification(result);

      if (!result.valide) {
        setError(result.message || "QR code PV invalide.");
        return;
      }

      if (result.installation?.id !== missionId) {
        setError("Ce QR code ne correspond pas à cette mission.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur pendant la vérification du QR code.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const pickPdf = async () => {
    try {
      setError(null);
      setSuccessMessage(null);

      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      if (
        file.mimeType !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        setError("Veuillez sélectionner un fichier PDF.");
        return;
      }

      setSelectedPdf({
        name: file.name,
        uri: file.uri,
        size: file.size,
        mimeType: file.mimeType,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de sélectionner le PDF.",
      );
    }
  };

  const continueWithoutQr = () => {
    setQrContent(null);
    setQrVerification(null);
    setWithoutQr(true);
    setError(null);
  };

  const resetQr = () => {
    setQrContent(null);
    setQrVerification(null);
    setWithoutQr(false);
    setError(null);
  };

  const submitPv = async (): Promise<PvUploadResponse | null> => {
    if (!selectedPdf) {
      setError("Veuillez sélectionner le PV au format PDF.");
      return null;
    }

    if (!installation || installation.etape !== "FINITIONS") {
      setError("L'envoi du PV est possible uniquement à l'étape FINITIONS.");
      return null;
    }

    if (installation.pvAVerifier) {
      setError("Un PV est déjà en attente de vérification par le bureau.");
      return null;
    }

    if (qrContent && (
      !qrVerification?.valide ||
      qrVerification.installation?.id !== missionId
    )) {
      setError("Le QR code doit être valide et correspondre à cette mission.");
      return null;
    }

    try {
      setIsUploading(true);
      setError(null);
      setSuccessMessage(null);

      const result = await uploadPv(
        missionId,
        selectedPdf,
        qrContent || undefined,
      );

      setSuccessMessage(
        result.pvAVerifier
          ? "PV envoyé. Il sera vérifié par le bureau."
          : "PV envoyé et validé avec succès.",
      );

      await loadInstallation();

      return result;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur pendant l'envoi du PV.",
      );
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    installation,
    qrVerification,
    qrContent,
    selectedPdf,
    isLoading,
    isVerifying,
    isUploading,
    error,
    successMessage,
    withoutQr,
    handleScan,
    pickPdf,
    continueWithoutQr,
    resetQr,
    submitPv,
    reload: loadInstallation,
  };
}
