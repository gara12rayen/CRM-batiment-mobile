import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { MaTacheView } from "@/features/commentaires/views/MaTacheView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

/** /chantiers/ma-tache?chantierId=12&tacheId=5 — a task of the sous-traitant and its comments. */
export default function MaTacheRoute() {
  const { chantierId, tacheId } = useLocalSearchParams<{ chantierId: string; tacheId: string }>();
  return (
    <RouteProtegee
      titre="Ma tâche"
      autorise={permissions.canAccessSubcontractorPortal}
      refus="Réservé aux sous-traitants."
    >
      <MaTacheView chantierId={Number(chantierId)} tacheId={Number(tacheId)} />
    </RouteProtegee>
  );
}
