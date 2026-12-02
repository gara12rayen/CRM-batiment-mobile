import { Pressable, StyleSheet, View } from "react-native";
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
  bandeau: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: colors.ambre.DEFAULT,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
  },
  appuye: { opacity: 0.85 },
  textes: { flex: 1, gap: 2 },
  titre: { color: colors.text.DEFAULT, fontSize: 17, fontWeight: "800" },
  detail: { color: colors.text.DEFAULT, fontSize: 14, fontWeight: "500" },
  pastille: {
    backgroundColor: colors.text.DEFAULT,
    borderRadius: radius.full,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  pastilleTexte: { color: colors.white, fontSize: 14, fontWeight: "700" },
});
