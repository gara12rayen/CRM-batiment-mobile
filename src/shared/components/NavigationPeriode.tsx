import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";

type Props = {
  libelle: string;
  onPrecedent: () => void;
  onSuivant: () => void;
  /** No future period (hours, photos: nothing to see after this month) */
  suivantDesactive?: boolean;
  /** « Revenir à cette semaine » when the user moved away */
  onRevenir?: () => void;
  texteRevenir?: string;
};

/** ‹ period › : month of the hours and photos, week of the planning. */
export function NavigationPeriode({
  libelle,
  onPrecedent,
  onSuivant,
  suivantDesactive,
  onRevenir,
  texteRevenir,
}: Props) {
  return (
    <View style={styles.navigation}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Période précédente"
        onPress={onPrecedent}
        style={styles.fleche}
      >
        <Text style={styles.flecheTexte}>‹</Text>
      </Pressable>
      <View style={styles.centre}>
        <Text style={styles.libelle}>{libelle}</Text>
        {onRevenir && texteRevenir ? (
          <Pressable accessibilityRole="button" onPress={onRevenir}>
            <Text style={styles.lien}>{texteRevenir}</Text>
          </Pressable>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Période suivante"
        disabled={suivantDesactive}
        onPress={onSuivant}
        style={[styles.fleche, suivantDesactive && styles.attenue]}
      >
        <Text style={styles.flecheTexte}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  fleche: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  flecheTexte: { fontSize: taille.titre, color: colors.brand[700], fontWeight: "700" },
  attenue: { opacity: 0.4 },
  centre: { flex: 1, alignItems: "center", gap: 2 },
  libelle: {
    fontWeight: "700",
    color: colors.text.DEFAULT,
    textTransform: "capitalize",
    textAlign: "center",
  },
  lien: { color: colors.brand[700], fontWeight: "600", fontSize: taille.petit },
});
