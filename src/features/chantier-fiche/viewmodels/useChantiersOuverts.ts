import { useEffect, useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import {
  listChantiersOuvertsSousTraitant,
  type ChantierSousTraitantItem,
} from "../services/chantierFiche.service";

/** Sous-traitant: his job sites open to hours and photos, loaded once (null while loading). */
export function useChantiersOuverts() {
  const [chantiers, setChantiers] = useState<ChantierSousTraitantItem[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let vivant = true;
    listChantiersOuvertsSousTraitant()
      .then((cs) => vivant && setChantiers(cs))
      .catch((e) => {
        if (!vivant) return;
        setChantiers([]);
        setErreur(getErrorMessage(e, "Impossible de charger vos chantiers."));
      });
    return () => {
      vivant = false;
    };
  }, []);

  return { chantiers, erreur };
}
