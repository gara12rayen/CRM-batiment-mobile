import { useCallback, useState } from "react";
import { listChantiers } from "@/features/chantiers/services/chantiers.service";
import { useDonnees } from "@/shared/hooks/useDonnees";

export type OngletValidation = "heures" | "photos" | "rapports";

export const ONGLETS_VALIDATION: { cle: OngletValidation; label: string }[] = [
  { cle: "heures", label: "Heures" },
  { cle: "photos", label: "Photos" },
  { cle: "rapports", label: "Rapports" },
];

/** Job sites where photos and reports can still be waiting (a cancelled or closed one: no). */
const STATUTS = ["PLANIFIE", "EN_COURS", "SUSPENDU", "TERMINE"] as const;

/** Tab + job site chosen (photos and reports are read job site by job site). */
export function useValidationViewModel() {
  const [onglet, setOnglet] = useState<OngletValidation>("heures");
  const [choisi, setChoisi] = useState<number | null>(null);
  const charger = useCallback(
    async () => (await listChantiers({ statuts: [...STATUTS], limit: 100 })).data,
    [],
  );
  const d = useDonnees(charger, "Impossible de charger vos chantiers.");
  const chantiers = d.donnees ?? [];
  // first job site by default; a job site that left the list is no longer chosen
  const chantierId = chantiers.some((c) => c.id === choisi) ? choisi : (chantiers[0]?.id ?? null);

  return {
    onglet,
    setOnglet,
    chantiers,
    chantierId,
    setChantierId: setChoisi,
    chargementChantiers: d.chargement,
    erreurChantiers: d.erreur,
  };
}
