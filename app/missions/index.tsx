import { permissions } from "@/features/auth/utils/permissions";
import { MissionsView } from "@/features/missions/views/MissionsView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function MissionsRoute() {
  return (
    <RouteProtegee
      titre="Mes missions"
      autorise={permissions.canAccessSubcontractorPortal}
      refus="Missions réservées aux installateurs."
    >
      <MissionsView />
    </RouteProtegee>
  );
}
