import { useCallback } from "react";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { SavAction, SavPriorite } from "../models/Sav";
import {
  ajouterNoteSav,
  changerPrioriteSav,
  changerStatutSav,
  getSav,
} from "../services/sav.service";

/** Ticket detail: status actions, priority, notes, history. Reloads after each action. */
export function useSavDetailViewModel(id: number) {
  const charger = useCallback(() => getSav(id), [id]);
  const d = useDonnees(charger, "Impossible de charger le ticket.");
  const a = useActions(d.recharger);

  return {
    ticket: d.donnees,
    chargement: d.chargement,
    erreur: d.erreur,
    retour: a.retour,
    enCours: a.enCours,
    changerStatut: (
      action: SavAction,
      label: string,
      note?: { note: string; visibleClient: boolean },
    ) => a.executer(action, () => changerStatutSav(id, action, note), `${label} : enregistré.`),
    changerPriorite: (priorite: SavPriorite) =>
      a.executer("priorite", () => changerPrioriteSav(id, priorite), "Priorité modifiée."),
    ajouterNote: (contenu: string, visibleClient: boolean) =>
      a.executer(
        "note",
        () => ajouterNoteSav(id, contenu, visibleClient),
        visibleClient ? "Réponse envoyée au client." : "Note ajoutée.",
      ),
  };
}
