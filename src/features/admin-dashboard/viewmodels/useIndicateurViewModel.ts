import { useCallback } from "react";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { Indicateur } from "../models/DashboardAdmin";
import { detailIndicateur } from "../services/dashboardAdmin.service";

/** Lines behind one indicator of the admin dashboard. */
export function useIndicateurViewModel(indicateur: Indicateur) {
  const charger = useCallback(() => detailIndicateur(indicateur), [indicateur]);
  const d = useDonnees(charger, "Impossible de charger le détail.");
  return {
    lignes: d.donnees ?? [],
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
  };
}
