import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { MissionDetailView } from "@/features/missions/views/MissionDetailView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function MissionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RouteProtegee
      titre="Mission"
      autorise={permissions.canAccessSubcontractorPortal}
      refus="Missions réservées aux installateurs."
    >
      <MissionDetailView id={Number(id)} />
    </RouteProtegee>
  );
}
