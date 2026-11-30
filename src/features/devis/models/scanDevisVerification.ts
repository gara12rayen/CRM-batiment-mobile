export type DevisVerificationStatus =
  | "to_review"
  | "wrong_version";

export type DevisVerificationInput = {
  scannedVersion: number;
  currentVersion: number;
  hasSignature: boolean;
  hasBonPourAccord: boolean;
  hasRatures: boolean;
};

export type DevisVerificationResult = {
  status: DevisVerificationStatus;
  title: string;
  message: string;
};

export function verifyDevis(
  input: DevisVerificationInput
): DevisVerificationResult {
  // Vérifier la version du devis
  if (input.scannedVersion !== input.currentVersion) {
    return {
      status: "wrong_version",
      title: "Mauvaise version",
      message:
        "La version scannée n'est pas la dernière version du devis. Aucun scan ne sera envoyé.",
    };
  }

  // Vérifier les éléments de conformité
  if (
    !input.hasSignature ||
    !input.hasBonPourAccord ||
    input.hasRatures
  ) {
    return {
      status: "to_review",
      title: "Devis à vérifier",
      message:
        "Le devis nécessite une vérification par un administrateur.",
    };
  }

  // Le mobile ne valide pas définitivement le devis
  return {
    status: "to_review",
    title: "Devis conforme",
    message:
      "Le scan peut être transmis à l'administrateur. Le statut restera « Signé papier – à vérifier » jusqu'à sa validation.",
  };
}