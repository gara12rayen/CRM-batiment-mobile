import { useCallback } from "react";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { getFacture, ouvrirPdfFacture } from "../services/factures.service";

export function useFactureDetailViewModel(id: number) {
  const charger = useCallback(() => getFacture(id), [id]);
  const d = useDonnees(charger, "Impossible de charger la facture.");
  const a = useActions();

  return {
    facture: d.donnees,
    chargement: d.chargement,
    erreur: d.erreur,
    retour: a.retour,
    enCours: a.enCours,
    ouvrirPdf: () =>
      d.donnees &&
      a.executer(
        "pdf",
        () => ouvrirPdfFacture(id, d.donnees?.reference ?? null),
        "PDF ouvert.",
        "Impossible d’ouvrir le PDF.",
      ),
  };
}
