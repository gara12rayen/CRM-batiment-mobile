import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { useRouter, type Href } from "expo-router";
import { Text } from "@/shared/ui/Text";
import { Icone } from "@/shared/ui/Icone";
import { colors } from "@/core/theme/colors";
import { useNotifications } from "../NotificationsProvider";

/** Header of every tab: a bell (line icon) with the number of unread ones in a dark dot. */
export function BoutonNotifications() {
  const router = useRouter();
  const { nonLues } = useNotifications();
  const compteur = nonLues > 99 ? "99+" : String(nonLues);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        nonLues ? `Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}` : "Notifications"
      }
      hitSlop={8}
      onPress={() => router.push("/notifications" as Href)}
      style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
    >
      <Icone nom="notifications" actif={nonLues > 0} taille={20} />
      {nonLues > 0 ? (
        <View style={styles.pastille}>
          <Text style={styles.compteur}>{compteur}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface.DEFAULT,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border.DEFAULT,
  },
  appuye: { opacity: 0.6 },
  pastille: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.text.DEFAULT,
    borderWidth: 2,
    borderColor: colors.background.DEFAULT,
  },
  // Badge counter: the only size outside the scale (must fit in an 18 px circle)
  compteur: { color: colors.white, fontSize: 10, fontWeight: "800", lineHeight: 12 },
});
