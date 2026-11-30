import { permissions } from "@/features/auth/utils/permissions";
import { ModeInstallationRequis } from "@/features/installations/components/ModeInstallationRequis";
import { InstallationsView } from "@/features/installations/views/InstallationsView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function InstallationsRoute() {
  return (
    <RouteProtegee
      titre="Installations déléguées"
      autorise={permissions.canManageInstallations}
      refus="Suivi réservé au bureau."
    >
      <ModeInstallationRequis>
        <InstallationsView />
      </ModeInstallationRequis>
    </RouteProtegee>
  );
}
