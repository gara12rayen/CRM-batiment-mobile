import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { getErrorMessage } from "@/core/api/api-client";

/**
 * Data of a screen, loaded each time the screen comes back (useFocusEffect), with
 * pull-to-refresh and an error message. `charger` must be stable (useCallback): when it
 * changes (filter…), the data are loaded again.
 */
export function useDonnees<T>(charger: () => Promise<T>, messageErreur: string) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  /** Only the answer of the last call is kept (a slow old answer never overwrites a newer one) */
  const dernier = useRef(0);

  const recharger = useCallback(async () => {
    const numero = ++dernier.current;
    setErreur(null);
    try {
      const resultat = await charger();
      if (numero === dernier.current) setDonnees(resultat);
    } catch (e) {
      if (numero === dernier.current) setErreur(getErrorMessage(e, messageErreur));
    } finally {
      if (numero === dernier.current) {
        setChargement(false);
        setRafraichissement(false);
      }
    }
  }, [charger, messageErreur]);

  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );

  return {
    donnees,
    chargement,
    rafraichissement,
    erreur,
    recharger,
    /** Filter changed: show the spinner until the new data arrive */
    attendre: () => setChargement(true),
    actualiser: () => {
      setRafraichissement(true);
      void recharger();
    },
  };
}
