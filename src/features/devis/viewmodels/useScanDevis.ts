
import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";

import {
  parseScanDevisQr,
  type ScanDevisQrData,
} from "../models/scanDevisQr";

import {
  findPendingDevisByReference,
  type PendingDevis,
} from "../models/pendingDevis";

import {
  verifyDevis,
  type DevisVerificationResult,
} from "../models/scanDevisVerification";

type SelectedPdf = {
  name: string;
  uri: string;
  size: number | null;
  mimeType: string | null;
};

type VerificationScenario =
  | "conforme"
  | "rature"
  | "wrong_version";

export function useScanDevis() {
  const [scannedData, setScannedData] =
    useState<ScanDevisQrData | null>(null);

  const [scanError, setScanError] =
    useState<string | null>(null);

  const [selectedPdf, setSelectedPdf] =
    useState<SelectedPdf | null>(null);

  const [pdfError, setPdfError] =
    useState<string | null>(null);

  // Mode de saisie manuelle
  const [isManualMode, setIsManualMode] =
    useState(false);

  const [manualReference, setManualReference] =
    useState("");

  const [manualReferenceError, setManualReferenceError] =
    useState<string | null>(null);

  const [submittedReference, setSubmittedReference] =
    useState<string | null>(null);

  // Devis trouvé dans la liste des devis en attente
  const [foundDevis, setFoundDevis] =
    useState<PendingDevis | null>(null);

  // Résultat de la vérification
  const [verificationResult, setVerificationResult] =
    useState<DevisVerificationResult | null>(null);

  // Traitement des données du QR Code
  function handleScan(rawData: string) {
    if (scannedData !== null || scanError !== null) {
      return;
    }

    const result = parseScanDevisQr(rawData);

    if (!result.success) {
      setScanError(result.error);
      return;
    }

    setScannedData(result.data);
  }

  // Ouvrir le mode de saisie manuelle
  function openManualMode() {
    setIsManualMode(true);
    setScanError(null);
  }

  // Récupérer la référence saisie
  function handleManualReference(value: string) {
    setManualReference(value.toUpperCase());
    setManualReferenceError(null);
    setSubmittedReference(null);
    setFoundDevis(null);
    setSelectedPdf(null);
    setVerificationResult(null);
  }

  // Vérifier la référence et rechercher le devis
  function validateManualReference() {
    const referencePattern = /^DEV-\d{4}-\d{4}$/;
    const reference = manualReference.trim();

    if (!referencePattern.test(reference)) {
      setManualReferenceError(
        "Format invalide. Exemple : DEV-2026-0001."
      );
      setFoundDevis(null);
      setSubmittedReference(null);
      return;
    }

    const devis = findPendingDevisByReference(reference);

    if (devis === null) {
      setManualReferenceError(
        "Aucun devis en attente trouvé avec cette référence."
      );
      setFoundDevis(null);
      setSubmittedReference(null);
      return;
    }

    setManualReferenceError(null);
    setSubmittedReference(reference);
    setFoundDevis(devis);
    setSelectedPdf(null);
    setVerificationResult(null);
  }

  // Sélectionner le fichier PDF
  async function pickPdf() {
    setPdfError(null);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];

      if (!file) {
        setPdfError("Aucun fichier sélectionné.");
        return;
      }

      setSelectedPdf({
        name: file.name,
        uri: file.uri,
        size: file.size ?? null,
        mimeType: file.mimeType ?? null,
      });

      setVerificationResult(null);
    } catch {
      setPdfError(
        "Impossible de sélectionner le fichier PDF."
      );
    }
  }

  // Vérifier le devis sélectionné
  function verifySelectedDevis(
    scenario: VerificationScenario = "conforme"
  ) {
    // Un PDF doit être sélectionné avant la vérification
    if (selectedPdf === null) {
      setPdfError("Veuillez sélectionner un fichier PDF.");
      return;
    }

    const version =
      scannedData?.version ?? foundDevis?.version;

    if (version === undefined) {
      return;
    }

    let result: DevisVerificationResult;

    if (scenario === "conforme") {
      result = verifyDevis({
        scannedVersion: version,
        currentVersion: version,
        hasSignature: true,
        hasBonPourAccord: true,
        hasRatures: false,
      });
    } else if (scenario === "rature") {
      result = verifyDevis({
        scannedVersion: version,
        currentVersion: version,
        hasSignature: true,
        hasBonPourAccord: true,
        hasRatures: true,
      });
    } else {
      result = verifyDevis({
        scannedVersion: 1,
        currentVersion: 2,
        hasSignature: true,
        hasBonPourAccord: true,
        hasRatures: false,
      });
    }

    // Afficher le résultat uniquement.
    // Aucun envoi au backend et aucune modification du statut.
    setVerificationResult(result);
  }

  // Réinitialiser le scan
  function resetScan() {
    setScannedData(null);
    setScanError(null);
    setSelectedPdf(null);
    setPdfError(null);

    setIsManualMode(false);
    setManualReference("");
    setManualReferenceError(null);
    setSubmittedReference(null);
    setFoundDevis(null);
    setVerificationResult(null);
  }

  return {
    scannedData,
    scanError,
    selectedPdf,
    pdfError,

    isManualMode,
    manualReference,
    manualReferenceError,
    submittedReference,
    foundDevis,

    verificationResult,

    handleScan,
    openManualMode,
    handleManualReference,
    validateManualReference,
    pickPdf,
    verifySelectedDevis,
    resetScan,
  };
}
