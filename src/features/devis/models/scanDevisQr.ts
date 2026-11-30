
export type ScanDevisQrData = {
  id: string;
  reference: string;
  version: number;
  securityCode: string;
};

export type ScanDevisQrResult =
  | {
      success: true;
      data: ScanDevisQrData;
    }
  | {
      success: false;
      error: string;
    };

export function parseScanDevisQr(
  rawData: string
): ScanDevisQrResult {
  try {
    const parsedData: unknown = JSON.parse(rawData);

    if (
      typeof parsedData !== "object" ||
      parsedData === null ||
      Array.isArray(parsedData)
    ) {
      return {
        success: false,
        error: "Format QR Code invalide.",
      };
    }

    const qrData = parsedData as Record<string, unknown>;

    const referencePattern = /^DEV-\d{4}-\d{4}$/;

    if (
      typeof qrData.id !== "string" ||
      qrData.id.trim() === "" ||
      typeof qrData.reference !== "string" ||
      !referencePattern.test(qrData.reference) ||
      typeof qrData.version !== "number" ||
      !Number.isInteger(qrData.version) ||
      qrData.version < 1 ||
      typeof qrData.securityCode !== "string" ||
      qrData.securityCode.trim() === ""
    ) {
      return {
        success: false,
        error: "Les informations du QR Code sont invalides.",
      };
    }

    return {
      success: true,
      data: {
        id: qrData.id,
        reference: qrData.reference,
        version: qrData.version,
        securityCode: qrData.securityCode,
      },
    };
  } catch {
    return {
      success: false,
      error: "Impossible de lire les données du QR Code.",
    };
  }
}
