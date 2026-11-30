import { useCallback } from "react";
import { useAccess } from "@/features/access/AccessProvider";
import { installationsVisibles } from "@/features/installations/models/Installation";
import { getCompteursInstallations } from "@/features/installations/services/installations.service";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { getCompteursValidations, getDashboardAdmin } from "../services/dashboardAdmin.service";

/**
 * Admin home: the 5 indicators + counters of what is waiting (validations, installations).
 * The counters never block the dashboard: if one fails, its card just shows no number.
 */
export function useDashboardAdminViewModel() {
  const { user } = useAccess();
  const avecInstallations = installationsVisibles(user?.company?.modeInstallation);

  const charger = useCallback(async () => {
    const [dashboard, validations, installations] = await Promise.allSettled([
      getDashboardAdmin(),
      getCompteursValidations(),
      avecInstallations ? getCompteursInstallations() : Promise.resolve(null),
    ]);
    if (dashboard.status === "rejected") throw dashboard.reason;
    return {
      dashboard: dashboard.value,
      validations: validations.status === "fulfilled" ? validations.value : null,
      installations: installations.status === "fulfilled" ? installations.value : null,
    };
  }, [avecInstallations]);
  const d = useDonnees(charger, "Impossible de charger le tableau de bord.");

  return {
    dashboard: d.donnees?.dashboard ?? null,
    validations: d.donnees?.validations ?? null,
    installations: d.donnees?.installations ?? null,
    avecInstallations,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
  };
}
