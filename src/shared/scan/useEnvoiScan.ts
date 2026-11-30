import { useEffect, useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import { nouvelleCleIdempotence } from "@/core/api/idempotency";
import { positionActuelle, type FichierLocal } from "@/shared/media/media.service";
import { useScanPages } from "./useScanPages";

export type Position = { latitude: number; longitude: number } | null;

/** « DEV-2026-0042 signé » → « DEV-2026-0042_signe.pdf » (safe file name). */
export const nomPdf = (base: string) =>
  `${base
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w.-]+/g, "_")}.pdf`;

/**
 * Signed document sent as one PDF (partie 1, reused by the signed quote and the PV):
 * pages → PDF → upload with the place. The idempotency key belongs to THIS set of pages:
 * a retry after a network cut is stored once, a changed set is a new upload.
 */
export function useEnvoiScan() {
  const scan = useScanPages();
  const [cle, setCle] = useState(nouvelleCleIdempotence);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    setCle(nouvelleCleIdempotence());
  }, [scan.pages]);

  /** Builds the PDF and calls `depot`; null when it failed (the message is in `erreur`). */
  async function envoyer<T>(
    nom: string,
    depot: (pdf: FichierLocal, position: Position, cle: string) => Promise<T>,
    messageErreur = "Le scan n’a pas pu être envoyé.",
  ): Promise<T | null> {
    if (!scan.pages.length || envoi) return null;
    setEnvoi(true);
    setErreur(null);
    try {
      const pdf = await scan.pdf(nomPdf(nom));
      return await depot(pdf, await positionActuelle(), cle);
    } catch (e) {
      setErreur(getErrorMessage(e, messageErreur));
      return null;
    } finally {
      setEnvoi(false);
    }
  }

  return {
    scan,
    envoi,
    erreur,
    /** Nothing can be sent while a page is being prepared or the PDF is going */
    occupe: envoi || scan.enCours,
    envoyer,
    vider: () => {
      scan.vider();
      setErreur(null);
    },
  };
}

export type EnvoiScan = ReturnType<typeof useEnvoiScan>;
