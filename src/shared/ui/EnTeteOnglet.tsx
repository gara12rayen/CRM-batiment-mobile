import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "./Pressable";
import { Icone } from "./Icone";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { BoutonNotifications } from "@/features/notifications/components/BoutonNotifications";
import { Text } from "./Text";

/**
 * Header of the main screens: a big title on the left (« Chantiers »), a small line above it
 * when useful (the date on the home screen), the ☰ menu on the left and the bell on the right.
 * No bar, no shadow: the title sits on the page.
 */
export function EnTeteOnglet({
  titre,
  surTitre,
  onMenu,
}: {
  titre: string;
  surTitre?: string;
  /** Opens the left menu */
  onMenu?: () => void;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.zone, { paddingTop: top + 6 }]}>
      <View style={styles.rangee}>
        {onMenu ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le menu"
            onPress={onMenu}
            hitSlop={6}
            style={({ pressed }) => [styles.menu, pressed && styles.appuye]}
          >
            <Icone nom="menu" taille={22} couleur={colors.text.DEFAULT} />
          </Pressable>
        ) : null}
        <Text style={styles.surTitre} numberOfLines={1}>
          {surTitre ?? ""}
        </Text>
        <BoutonNotifications />
      </View>
      <Text style={styles.titre} accessibilityRole="header" numberOfLines={1}>
        {titre}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    backgroundColor: colors.background.DEFAULT,
    paddingHorizontal: spacing.lg,
    paddingBottom: 4,
  },
  rangee: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 40,
  },
  menu: {
    width: 40,
    height: 40,
    marginLeft: -8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  appuye: { opacity: 0.6 },
  surTitre: { flex: 1, fontSize: taille.petit, fontWeight: "600", color: colors.text.muted },
  titre: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: -0.6,
    lineHeight: 36,
    color: colors.text.DEFAULT,
  },
});
