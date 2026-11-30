import { useCallback, useEffect, useState } from "react";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { FILTRES_FACTURES } from "../models/Facture";
import { listFactures } from "../services/factures.service";

/** List of invoices: a filter (to cash by default) and a search sent 400 ms after the last key. */
export function useFacturesViewModel() {
  const [filtre, setFiltre] = useState(FILTRES_FACTURES[0].cle);
  const [saisie, setSaisie] = useState("");
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setRecherche(saisie), 400);
    return () => clearTimeout(t);
  }, [saisie]);

  const statuts = FILTRES_FACTURES.find((f) => f.cle === filtre)?.statuts ?? [];
  const charger = useCallback(
    () => listFactures({ statuts, recherche }),
    // statuts comes from the constant list: the key is enough
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtre, recherche],
  );
  const d = useDonnees(charger, "Impossible de charger les factures.");

  return {
    factures: d.donnees?.data ?? [],
    total: d.donnees?.meta.total ?? 0,
    filtre,
    saisie,
    setSaisie,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    choisirFiltre: (cle: string) => {
      if (cle === filtre) return;
      d.attendre();
      setFiltre(cle);
    },
  };
}
