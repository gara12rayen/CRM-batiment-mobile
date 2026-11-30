import { Redirect, type Href } from "expo-router";
import { AccessGate } from "@/features/access/AccessGate";
import { resolveDefaultTabHref } from "@/features/access/accessEngine";
import { useAccess } from "@/features/access/AccessProvider";
import { DashboardAdminView } from "@/features/admin-dashboard/views/DashboardAdminView";
import { ChefDashboardView } from "@/features/dashboard/views/ChefDashboardView";
import { DashboardView } from "@/features/dashboard/views/DashboardView";
import { Loading } from "@/shared/components/Loading";
import PortailSousTraitant from "./portail";

/**
 * « Accueil » tab, by role (fusion main + partie 2-3):
 * admin -> 5 key indicators + what is waiting (partie 4), chef -> his dashboard (partie 3),
 * sous-traitant -> his portal, technico -> commercial dashboard (partie 2). Without the « dashboard » right -> first tab of the role.
 */
export default function HomeTabRoute() {
  const { ready, has, profile, user } = useAccess();

  if (!ready) {
    return <Loading />;
  }

  if (!has("dashboard")) {
    return <Redirect href={resolveDefaultTabHref(profile) as Href} />;
  }

  return (
    <AccessGate permission="dashboard">
      {user?.role === "ADMIN" ? (
        <DashboardAdminView />
      ) : user?.role === "CHEF_CHANTIER" ? (
        <ChefDashboardView />
      ) : user?.role === "SOUS_TRAITANT" ? (
        <PortailSousTraitant />
      ) : (
        <DashboardView />
      )}
    </AccessGate>
  );
}
