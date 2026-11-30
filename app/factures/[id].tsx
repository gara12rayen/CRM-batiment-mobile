import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { FactureDetailView } from "@/features/factures/views/FactureDetailView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function FactureRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RouteProtegee
      titre="Facture"
      autorise={permissions.canReadInvoices}
      refus="Les factures sont réservées au bureau."
    >
      <FactureDetailView id={Number(id)} />
    </RouteProtegee>
  );
}
