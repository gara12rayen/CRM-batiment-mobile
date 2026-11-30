import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { EnvoiPhotosRapportView } from "@/features/photos-rapports/views/EnvoiPhotosRapportView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function NouvellesPhotosPortailRoute() {
  const { chantierId } = useLocalSearchParams<{ chantierId: string }>();
  return (
    <RouteProtegee
      titre="Envoyer des photos"
      autorise={permissions.canAccessSubcontractorPortal}
      refus="Envoi réservé aux sous-traitants du chantier."
    >
      <EnvoiPhotosRapportView chantierId={Number(chantierId)} mode="photos" portail />
    </RouteProtegee>
  );
}
