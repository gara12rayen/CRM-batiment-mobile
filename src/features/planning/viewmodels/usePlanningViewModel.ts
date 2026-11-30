import { useCallback, useMemo, useState } from "react";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { ajouterJours, aujourdHui } from "@/shared/utils/dates";
import { joursSemaine, lundiDe, parJour } from "../models/Planning";
import { getPlanning } from "../services/planning.service";

/** One week of planning, from Monday to Sunday; ‹ › move by a week. */
export function usePlanningViewModel() {
  const [lundi, setLundi] = useState(() => lundiDe(aujourdHui()));
  const jours = useMemo(() => joursSemaine(lundi), [lundi]);
  const charger = useCallback(() => getPlanning(jours[0], jours[6]), [jours]);
  const d = useDonnees(charger, "Impossible de charger le planning.");

  const changer = (semaines: number) => {
    d.attendre();
    setLundi((l) => ajouterJours(l, 7 * semaines));
  };

  return {
    jours: d.donnees ? parJour(d.donnees, jours) : [],
    du: jours[0],
    au: jours[6],
    aujourdhui: aujourdHui(),
    estSemaineCourante: lundi === lundiDe(aujourdHui()),
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    precedente: () => changer(-1),
    suivante: () => changer(1),
    cetteSemaine: () => {
      const l = lundiDe(aujourdHui());
      if (l === lundi) return;
      d.attendre();
      setLundi(l);
    },
  };
}
