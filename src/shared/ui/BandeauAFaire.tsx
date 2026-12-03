import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors, radius, spacing } from "@/core/theme";

type Props = {
  titre: string;
  detail?: string;
  /** Word of the dark pill on the right (« Ouvrir », « Voir »…) */
  action?: string;
  onPress: () => void;
};

/** Amber banner: the one thing waiting for the user (amber is kept for « à faire » only). */
export function BandeauAFaire({ titre, detail, action = "Ouvrir", onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${titre}. ${detail}` : titre}
      onPress={onPress}
      style={({ pressed }) => [styles.bandeau, pressed && styles.appuye]}
    >
      <View style={styles.textes}>
        <Text style={styles.titre}>{titre}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <View style={styles.pastille}>
        <Text style={styles.pastilleTexte}>{action}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Soft amber (amber means « to do » in the whole app), the action as a solid amber button
  bandeau: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: colors.ambre.doux,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  appuye: { opacity: 0.85 },
  textes: { flex: 1, gap: 2 },
  titre: { color: colors.ambre.texte, fontSize: taille.corps, fontWeight: "800" },
  detail: { color: colors.ambre.texte, fontSize: taille.petit, fontWeight: "500", opacity: 0.85 },
  pastille: {
    backgroundColor: colors.status.warning,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  pastilleTexte: { color: colors.white, fontSize: taille.petit, fontWeight: "700" },
});
