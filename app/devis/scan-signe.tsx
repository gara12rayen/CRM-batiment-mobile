import { useLocalSearchParams } from "expo-router";
import { permissions } from "@/features/auth/utils/permissions";
import { ScanDevisSigneView } from "@/features/devis-signe/views/ScanDevisSigneView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

/** Scan of a quote signed on paper. `?devisId=12`: opened from a quote (no QR step). */
export default function ScanDevisSigneRoute() {
  const { devisId } = useLocalSearchParams<{ devisId?: string }>();
  const id = devisId ? Number(devisId) : undefined;
  return (
    <RouteProtegee
      titre="Devis signé sur papier"
      autorise={permissions.canScanSignedQuote}
      refus="Le dépôt d’un devis signé est réservé au bureau."
    >
      <ScanDevisSigneView devisId={id && Number.isInteger(id) && id > 0 ? id : undefined} />
    </RouteProtegee>
  );
}
