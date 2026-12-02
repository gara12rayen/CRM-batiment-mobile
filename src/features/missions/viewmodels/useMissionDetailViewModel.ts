import { useCallback } from "react";
import { nouvelleCleIdempotence } from "@/core/api/idempotency";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { positionActuelle, type FichierLocal } from "@/shared/media/media.service";
import { libelleEtape } from "@/features/installations/models/Installation";
import type { Etape } from "@/features/installations/models/Installation";
import {
  actionMission,
  avancerMission,
  envoyerPhotosEtape,
  getMission,
  proposerDate,
  refuserMission,
  signalerMission,
} from "../services/missions.service";

export type NouveauSignalement = {
  type: "RESERVE" | "RETARD" | "INCIDENT";
  description: string;
  savDemande: boolean;
  photos: FichierLocal[];
};

/** One mission of the installer: answer, plan the date, photos of the step, report. */
export function useMissionDetailViewModel(id: number) {
  const charger = useCallback(() => getMission(id), [id]);
  const d = useDonnees(charger, "Impossible de charger la mission.");
  const a = useActions(d.recharger);

  return {
    mission: d.donnees,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    retour: a.retour,
    enCours: a.enCours,
    accepter: () =>
      a.executer(
        "accepter",
        () => actionMission(id, "accepter"),
        "Mission acceptée : le bureau est prévenu.",
      ),
    refuser: (motif: string) =>
      a.executer(
        "refuser",
        () => refuserMission(id, motif),
        "Mission refusée : le bureau est prévenu.",
      ),
    confirmerDate: () =>
      a.executer(
        "dates/confirmer",
        () => actionMission(id, "dates/confirmer"),
        "Date confirmée : place à la livraison du matériel.",
      ),
    proposerDate: (jour: string) =>
      a.executer(
        "dates/proposer",
        () => proposerDate(id, jour),
        "Date proposée : le bureau doit l’accepter.",
      ),
    envoyerPhotos: (etape: Etape, photos: FichierLocal[]) =>
      a.executer(
        "photos",
        async () =>
          envoyerPhotosEtape(id, etape, photos, await positionActuelle(), nouvelleCleIdempotence()),
        `${photos.length} photo(s) « ${libelleEtape(etape)} » envoyée(s).`,
      ),
    avancer: (vers: "POSE" | "FINITIONS") =>
      a.executer(
        "avancer",
        () => avancerMission(id, vers),
        `Étape « ${libelleEtape(vers)} » commencée.`,
      ),
    signaler: ({ photos, ...corps }: NouveauSignalement) =>
      a.executer(
        "signaler",
        () => signalerMission(id, corps, photos, nouvelleCleIdempotence()),
        "Signalement envoyé : le bureau est prévenu.",
      ),
  };
}
