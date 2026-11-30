import { useCallback, useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { Installateur } from "../models/Installation";
import {
  actionInstallation,
  attribuerInstallateur,
  getInstallation,
  listInstallateurs,
  rejeterPv,
  signalementEnSav,
  traiterSignalement,
  type ActionSimple,
} from "../services/installations.service";

export function useInstallationDetailViewModel(id: number) {
  const charger = useCallback(() => getInstallation(id), [id]);
  const d = useDonnees(charger, "Impossible de charger l’installation.");
  const a = useActions(d.recharger);
  const [installateurs, setInstallateurs] = useState<Installateur[] | null>(null);

  /** Installers are loaded only when the « Attribuer » window opens (once). */
  const chargerInstallateurs = async () => {
    if (installateurs) return;
    try {
      setInstallateurs(await listInstallateurs());
    } catch (e) {
      setInstallateurs([]);
      a.setRetour({
        type: "erreur",
        texte: getErrorMessage(e, "Impossible de charger les installateurs."),
      });
    }
  };

  return {
    installation: d.donnees,
    installateurs,
    chargement: d.chargement,
    erreur: d.erreur,
    retour: a.retour,
    enCours: a.enCours,
    chargerInstallateurs,
    action: (action: ActionSimple, succes: string) =>
      a.executer(action, () => actionInstallation(id, action), succes),
    attribuer: (corps: { sousTraitantId: number; note?: string | null; dateSouhaitee?: string }) =>
      a.executer(
        "attribuer",
        () => attribuerInstallateur(id, corps),
        "Mission proposée à l’installateur.",
      ),
    rejeterPv: (motif: string) =>
      a.executer(
        "pv/rejeter",
        () => rejeterPv(id, motif),
        "PV refusé : l’installateur doit le renvoyer.",
      ),
    traiterSignalement: (sid: number) =>
      a.executer(
        `traiter-${sid}`,
        () => traiterSignalement(id, sid),
        "Signalement marqué comme traité.",
      ),
    signalementEnSav: (sid: number) =>
      a.executer(
        `sav-${sid}`,
        () => signalementEnSav(id, sid),
        "Ticket SAV créé pour ce signalement.",
      ),
  };
}
