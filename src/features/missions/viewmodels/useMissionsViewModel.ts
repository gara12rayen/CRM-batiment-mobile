import { useCallback, useState } from "react";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { FiltreMission } from "../models/Mission";
import { listMissions } from "../services/missions.service";

/** « Mes missions »: proposed, in progress (default) or finished. */
export function useMissionsViewModel() {
  const [filtre, setFiltre] = useState<FiltreMission>("EN_COURS");
  const charger = useCallback(async () => (await listMissions(filtre)).data, [filtre]);
  const d = useDonnees(charger, "Impossible de charger vos missions.");

  return {
    missions: d.donnees ?? [],
    filtre,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    choisirFiltre: (f: FiltreMission) => {
      if (f === filtre) return;
      d.attendre();
      setFiltre(f);
    },
  };
}
