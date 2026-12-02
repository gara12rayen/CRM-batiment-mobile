import { Pressable, StyleSheet } from "react-native";
import { Text } from "@/shared/ui/Text";
import { useRouter, type Href } from "expo-router";
import { colors } from "@/core/theme/colors";
import { radius } from "@/core/theme/spacing";
import { useNotifications } from "../NotificationsProvider";

/** In the header of every tab: a word, not a bell; blue when something is unread. */
export function BoutonNotifications() {
  const router = useRouter();
  const { nonLues } = useNotifications();
  const texte = nonLues > 99 ? "99+ non lues" : nonLues ? `${nonLues} non lue${nonLues > 1 ? "s" : ""}` : "Notifications";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nonLues ? `Notifications, ${texte}` : "Notifications"}
      hitSlop={8}
      onPress={() => router.push("/notifications" as Href)}
      style={({ pressed }) => [styles.bouton, nonLues > 0 && styles.actif, pressed && styles.appuye]}
    >
      <Text style={[styles.texte, nonLues > 0 && styles.texteActif]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    marginRight: 12,
    paddingHorizontal: 12,
    minHeight: 36,
    justifyContent: "center",
    borderRadius: radius.full,
    backgroundColor: colors.surface.muted,
  },
  actif: { backgroundColor: colors.brand[700] },
  appuye: { opacity: 0.7 },
  texte: { color: colors.text.DEFAULT, fontSize: 13, fontWeight: "700" },
  texteActif: { color: colors.white },
});
