import { useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import { prendrePhoto, type FichierLocal } from "@/shared/media/media.service";
import { AutorisationRefuseeError, type TypeAutorisation } from "@/shared/permissions/autorisation";
import { assemblerPdf, MAX_PAGES } from "./pdfPages";

/**
 * Multi-page document scan (partie 1): one photo per page, cropped on the system screen
 * after the shot, compressed (< 500 Ko), reordered or removed, then assembled in one PDF.
 */
export function useScanPages() {
  const [pages, setPages] = useState<FichierLocal[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [refus, setRefus] = useState<TypeAutorisation | null>(null);
  const [enCours, setEnCours] = useState(false);

  const ajouterPage = async () => {
    if (pages.length >= MAX_PAGES) {
      setErreur(`${MAX_PAGES} pages au maximum.`);
      return;
    }
    setErreur(null);
    setRefus(null);
    setEnCours(true);
    try {
      const page = await prendrePhoto({ recadrer: true });
      if (page) setPages((p) => [...p, page].slice(0, MAX_PAGES));
    } catch (e) {
      if (e instanceof AutorisationRefuseeError) setRefus(e.type);
      else setErreur(getErrorMessage(e, "La photo n’a pas pu être prise."));
    } finally {
      setEnCours(false);
    }
  };

  const retirer = (index: number) => setPages((p) => p.filter((_, i) => i !== index));

  /** Moves a page one place up (index > 0). */
  const monter = (index: number) =>
    setPages((p) => {
      if (index <= 0 || index >= p.length) return p;
      const copie = [...p];
      [copie[index - 1], copie[index]] = [copie[index], copie[index - 1]];
      return copie;
    });

  /** One PDF with every page, in the order shown. */
  const pdf = (nom: string) => assemblerPdf(pages, nom);

  return {
    pages,
    erreur,
    refus,
    enCours,
    plein: pages.length >= MAX_PAGES,
    ajouterPage,
    retirer,
    monter,
    pdf,
    vider: () => setPages([]),
  };
}
