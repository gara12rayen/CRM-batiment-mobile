import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { colors } from "@/core/theme/colors";
import { useNotifications } from "../NotificationsProvider";
import { IconeCloche } from "./IconeCloche";

/** Bell in the header of every tab, with the unread counter. */
export function BoutonNotifications() {
  const router = useRouter();
  const { nonLues } = useNotifications();
  const texte = nonLues > 99 ? "99+" : String(nonLues);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        nonLues ? `Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}` : "Notifications"
      }
      hitSlop={10}
      onPress={() => router.push("/notifications" as Href)}
      style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
    >
      <IconeCloche taille={24} couleur={colors.text.DEFAULT} />
      {nonLues > 0 ? (
        <View style={styles.pastille}>
          <Text style={styles.pastilleTexte}>{texte}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: { paddingHorizontal: 12, paddingVertical: 4 },
  appuye: { opacity: 0.6 },
  pastille: {
    position: "absolute",
    top: -2,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.status.error,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surface.DEFAULT,
  },
  pastilleTexte: { color: colors.white, fontSize: 10, fontWeight: "700" },
});
