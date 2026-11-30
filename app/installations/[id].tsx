import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { ModeInstallationRequis } from "@/features/installations/components/ModeInstallationRequis";
import { InstallationDetailView } from "@/features/installations/views/InstallationDetailView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function InstallationDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RouteProtegee
      titre="Installation"
      autorise={permissions.canManageInstallations}
      refus="Suivi réservé au bureau."
    >
      <ModeInstallationRequis>
        <InstallationDetailView id={Number(id)} />
      </ModeInstallationRequis>
    </RouteProtegee>
  );
}
