import { Stack, useLocalSearchParams } from "expo-router";
import { estIndicateur, INDICATEURS } from "@/features/admin-dashboard/models/DashboardAdmin";
import { IndicateurDetailView } from "@/features/admin-dashboard/views/IndicateurDetailView";
import { permissions } from "@/features/auth/utils/permissions";
import { PlaceholderView } from "@/shared/components/PlaceholderView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function IndicateurRoute() {
  const { cle } = useLocalSearchParams<{ cle: string }>();
  return (
    <RouteProtegee
      titre="Détail"
      autorise={permissions.canReadAdminDashboard}
      refus="Réservé à l’administrateur."
    >
      {estIndicateur(cle) ? (
        <>
          <Stack.Screen options={{ title: INDICATEURS[cle] }} />
          <IndicateurDetailView indicateur={cle} />
        </>
      ) : (
        <PlaceholderView title="Indicateur inconnu" description="Revenez au tableau de bord." />
      )}
    </RouteProtegee>
  );
}
