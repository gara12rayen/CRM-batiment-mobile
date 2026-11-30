import { useCallback, useState } from "react";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { Etape } from "../models/Installation";
import { getCompteursInstallations, listInstallations } from "../services/installations.service";

/** Filter of the list: one step, the late ones (API flag), or everything. */
export type FiltreInstallations =
  | { type: "toutes" }
  | { type: "retard" }
  | { type: "etape"; etape: Etape };

const memeFiltre = (a: FiltreInstallations, b: FiltreInstallations) =>
  a.type === b.type && (a.type !== "etape" || (b.type === "etape" && a.etape === b.etape));

export function useInstallationsViewModel() {
  const [filtre, setFiltre] = useState<FiltreInstallations>({ type: "toutes" });
  const charger = useCallback(async () => {
    const [page, compteurs] = await Promise.all([
      listInstallations(
        filtre.type === "etape"
          ? { etape: filtre.etape }
          : filtre.type === "retard"
            ? { enRetard: true }
            : {},
      ),
      getCompteursInstallations(),
    ]);
    return { items: page.data, compteurs };
  }, [filtre]);
  const d = useDonnees(charger, "Impossible de charger les installations.");

  return {
    items: d.donnees?.items ?? [],
    compteurs: d.donnees?.compteurs ?? null,
    filtre,
    estActif: (f: FiltreInstallations) => memeFiltre(f, filtre),
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    choisirFiltre: (f: FiltreInstallations) => {
      if (memeFiltre(f, filtre)) return;
      d.attendre();
      setFiltre(f);
    },
  };
}
