import { Link } from "expo-router";
import { colors } from "@/core/theme/colors";
import { PlaceholderView } from "@/shared/components/PlaceholderView";

export default function NotFoundRoute() {
  return (
    <PlaceholderView
      title="Page introuvable"
      description="Cette page n'existe pas ou n'est plus disponible."
    >
      <Link href="/" style={{ color: colors.brand[700], marginTop: 16 }}>
        {"Retour à l'accueil"}
      </Link>
    </PlaceholderView>
  );
}
