import { useCallback } from "react";
import { texteHeures } from "@/features/heures/models/Pointage";
import {
  listPointagesAValider,
  refuserPointage,
  validerPointages,
} from "@/features/heures/services/pointages.service";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { useSelection } from "@/shared/hooks/useSelection";

/** Hours entered by the sous-traitants on my job sites, waiting for me (the API scopes the chef). */
export function useValidationHeures() {
  const charger = useCallback(() => listPointagesAValider(), []);
  const d = useDonnees(charger, "Impossible de charger les heures à valider.");
  const selection = useSelection();
  const a = useActions(async () => {
    selection.vider();
    await d.recharger();
  });
  const pointages = d.donnees?.data ?? [];
  const choisis = pointages.filter((p) => selection.estChoisi(p.id));
  const total = choisis.reduce((s, p) => s + p.heures, 0);

  return {
    pointages,
    selection,
    chargement: d.chargement,
    erreur: d.erreur,
    recharger: d.recharger,
    retour: a.retour,
    enCours: a.enCours,
    valider: () =>
      a.executer(
        "valider",
        () => validerPointages(choisis.map((p) => p.id)),
        `${choisis.length} pointage(s) validé(s) : ${texteHeures(total)}.`,
      ),
    refuser: (id: number, motif: string) =>
      a.executer(
        "refuser",
        () => refuserPointage(id, motif),
        "Heures refusées : le sous-traitant est prévenu.",
      ),
  };
}
