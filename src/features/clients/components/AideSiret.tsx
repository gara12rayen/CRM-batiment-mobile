import { ActivityIndicator, StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { radius } from "@/core/theme/spacing";
import type { ClientExistant, EtatSiret } from "../viewmodels/useRechercheSiret";

type Props = {
  etat: EtatSiret;
  message: string | null;
  differents: boolean;
  existant: ClientExistant | null;
  onRemplacer: () => void;
  onReessayer: () => void;
  onOuvrirFiche: (id: number) => void;
};

/** Under the SIRET field: progress, existing client (with its record), company found, or what to do. */
export function AideSiret(p: Props) {
  if (p.etat === "vide") {
    return (
      <Text style={[styles.aide, styles.decale]}>
        Tapez le SIRET : le nom, l’adresse et la TVA se remplissent seuls.
      </Text>
    );
  }

  if (p.etat === "existe" && p.existant) {
    const client = p.existant;
    return (
      <View style={styles.bandeau} accessibilityRole="alert">
        <Text style={styles.bandeauTitre}>Ce client existe déjà</Text>
        <Text style={styles.bandeauTexte}>
          {client.nom} a ce SIRET. Ouvrez sa fiche plutôt que d’en créer un autre.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => p.onOuvrirFiche(client.id)}
          style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
        >
          <Text style={styles.boutonTexte}>Ouvrir la fiche</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.bloc} accessibilityLiveRegion="polite">
      <View style={styles.ligne}>
        {p.etat === "recherche" ? (
          <ActivityIndicator size="small" color={colors.text.muted} />
        ) : null}
        {p.message ? (
          <Text
            style={[
              styles.aide,
              p.etat === "trouve" && styles.trouve,
              p.etat === "cle" && styles.cle,
              p.etat === "erreur" && styles.erreur,
            ]}
          >
            {p.message}
          </Text>
        ) : null}
      </View>
      {p.etat === "trouve" && p.differents ? (
        <Pressable accessibilityRole="button" onPress={p.onRemplacer} hitSlop={6}>
          <Text style={styles.lien}>Remplacer par les informations officielles</Text>
        </Pressable>
      ) : null}
      {p.etat === "erreur" ? (
        <Pressable accessibilityRole="button" onPress={p.onReessayer} hitSlop={6}>
          <Text style={styles.lien}>Réessayer</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 4, marginTop: -6, marginBottom: 10 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 8 },
  aide: { fontSize: taille.petit, color: colors.text.muted, flexShrink: 1 },
  decale: { marginTop: -6, marginBottom: 10 },
  trouve: { color: colors.status.success, fontWeight: "700" },
  cle: { color: colors.ambre.texte, fontWeight: "600" },
  erreur: { color: colors.status.errorText, fontWeight: "600" },
  lien: { fontSize: taille.petit, fontWeight: "700", color: colors.brand[700] },
  bandeau: {
    marginTop: -4,
    marginBottom: 12,
    padding: 14,
    gap: 6,
    borderRadius: radius.md,
    backgroundColor: colors.ambre.doux,
    borderLeftWidth: 4,
    borderLeftColor: colors.ambre.DEFAULT,
  },
  bandeauTitre: { fontSize: taille.corps, fontWeight: "800", color: colors.ambre.texte },
  bandeauTexte: { fontSize: taille.petit, color: colors.text.DEFAULT },
  bouton: {
    alignSelf: "flex-start",
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.text.DEFAULT,
  },
  appuye: { opacity: 0.75 },
  boutonTexte: { color: colors.white, fontSize: taille.corps, fontWeight: "700" },
});
