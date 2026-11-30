import { useCallback, useState } from "react";
import { useChantiersOuverts } from "@/features/chantier-fiche/viewmodels/useChantiersOuverts";
import { decalerMois } from "@/features/heures/models/Pointage";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { aujourdHui } from "@/shared/utils/dates";
import { parJour } from "../models/PhotosRapports";
import { listMesPhotos, supprimerMaPhoto } from "../services/photosRapports.service";

/** « Photos » of the sous-traitant: his photos of the month (to validate, validated, not kept). */
export function useMesPhotosViewModel() {
  const [mois, setMois] = useState(() => aujourdHui().slice(0, 7));
  const charger = useCallback(() => listMesPhotos(mois), [mois]);
  const d = useDonnees(charger, "Impossible de charger vos photos.");
  const a = useActions(d.recharger);
  const c = useChantiersOuverts();

  const changerMois = (n: number) => {
    d.attendre();
    setMois((m) => decalerMois(m, n));
  };

  return {
    mois,
    jours: d.donnees ? parJour(d.donnees.data) : [],
    totaux: d.donnees?.totaux ?? null,
    chantiers: c.chantiers,
    erreurChantiers: c.erreur,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    estMoisCourant: mois === aujourdHui().slice(0, 7),
    moisPrecedent: () => changerMois(-1),
    moisSuivant: () => changerMois(1),
    retour: a.retour,
    enCours: a.enCours,
    supprimer: (id: number) =>
      a.executer("supprimer", () => supprimerMaPhoto(id), "Photo supprimée."),
  };
}
