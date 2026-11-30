import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { SavDetailView } from "@/features/sav-terrain/views/SavDetailView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function SavDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RouteProtegee
      titre="Ticket SAV"
      autorise={permissions.canReadExecutionSav}
      refus="Vous n'avez pas accès au SAV."
    >
      <SavDetailView id={Number(id)} />
    </RouteProtegee>
  );
}
