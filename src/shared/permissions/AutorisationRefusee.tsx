import { Linking, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { TEXTES_AUTORISATION, type TypeAutorisation } from "./autorisation";

type Props = {
  type: TypeAutorisation;
  /** The system can still ask (first refusal on Android): « Réessayer » shows the question again */
  peutRedemander?: boolean;
  onReessayer?: () => void;
  /** Compact: inside a form (photos of a ticket…); otherwise a full block */
  compact?: boolean;
};

/**
 * Access refused: why the app needs it + « Ouvrir les réglages » (the only way back once
 * the user refused for good). Same block for camera, photos, micro, position, notifications.
 */
export function AutorisationRefusee({ type, peutRedemander, onReessayer, compact }: Props) {
  const t = TEXTES_AUTORISATION[type];
  return (
    <View style={[styles.bloc, compact && styles.compact]} accessibilityRole="alert">
      <Text style={styles.titre}>Accès « {t.titre} » refusé</Text>
      <Text style={styles.texte}>L’application en a besoin {t.pourquoi}</Text>
      <View style={styles.actions}>
        {peutRedemander && onReessayer ? (
          <Pressable
            accessibilityRole="button"
            onPress={onReessayer}
            style={[styles.bouton, styles.secondaire]}
          >
            <Text style={styles.secondaireTexte}>Réessayer</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => void Linking.openSettings()}
          style={[styles.bouton, styles.primaire]}
        >
          <Text style={styles.primaireTexte}>Ouvrir les réglages</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
    margin: spacing.md,
  },
  compact: { margin: 0, padding: spacing.md },
  titre: { color: "#92400E", fontWeight: "700", fontSize: 15 },
  texte: { color: "#92400E" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.xs },
  bouton: {
    minHeight: 42,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primaire: { backgroundColor: colors.brand[700] },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  secondaire: { borderWidth: 1, borderColor: "#B45309" },
  secondaireTexte: { color: "#92400E", fontWeight: "700" },
});
