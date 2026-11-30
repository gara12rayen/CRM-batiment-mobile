/**
 * QR codes printed by the API (do not change the format: it is checked server side):
 *  - quote : « BATIFLOW:DEV:<id>:<version>:<code> »  (devis-pdf.service.ts)
 *  - PV    : « BATIFLOW:PV:<installationId>:<code> » (installation-pv.service.ts)
 * Read on the phone first to give a clear message at once; the API then checks that the quote
 * exists, the code is right and the version is the current one (GET /devis/verifier-qr).
 */
export type QrBatiflow =
  | { type: "DEV"; id: number; version: number; code: string; contenu: string }
  | { type: "PV"; id: number; code: string; contenu: string };

export type ErreurQr = {
  erreur: "VIDE" | "PAS_BATIFLOW" | "MAUVAIS_DOCUMENT" | "FORMAT";
  message: string;
};

const DEV = /^BATIFLOW:DEV:(\d{1,9}):(\d{1,4}):([A-Z0-9]{6,12})$/;
const PV = /^BATIFLOW:PV:(\d{1,9}):([A-Z0-9]{6,12})$/;

const NOMS = { DEV: "devis", PV: "PV de fin de travaux" } as const;

/** Reads a scanned text. `attendu`: the document the screen expects. */
export function lireQrBatiflow(
  brut: string | null | undefined,
  attendu: "DEV" | "PV",
): QrBatiflow | ErreurQr {
  const contenu = (brut ?? "").trim();
  if (!contenu) return { erreur: "VIDE", message: "Le QR code est vide. Réessayez." };
  if (!contenu.startsWith("BATIFLOW:")) {
    return {
      erreur: "PAS_BATIFLOW",
      message: `Ce QR code ne vient pas d’un document BÂTLIA. Scannez le QR imprimé sur le ${NOMS[attendu]}.`,
    };
  }
  const type = contenu.startsWith("BATIFLOW:DEV:")
    ? "DEV"
    : contenu.startsWith("BATIFLOW:PV:")
      ? "PV"
      : null;
  if (type && type !== attendu) {
    return {
      erreur: "MAUVAIS_DOCUMENT",
      message: `C’est le QR d’un ${NOMS[type]}, pas d’un ${NOMS[attendu]}.`,
    };
  }
  const m = attendu === "DEV" ? DEV.exec(contenu) : PV.exec(contenu);
  if (!m)
    return {
      erreur: "FORMAT",
      message: "QR code abîmé ou incomplet. Réessayez, ou saisissez le devis à la main.",
    };
  return attendu === "DEV"
    ? { type: "DEV", id: Number(m[1]), version: Number(m[2]), code: m[3], contenu }
    : { type: "PV", id: Number(m[1]), code: m[2], contenu };
}

export const estErreurQr = (r: QrBatiflow | ErreurQr): r is ErreurQr => "erreur" in r;
