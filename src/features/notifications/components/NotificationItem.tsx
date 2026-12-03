import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { Icone } from "@/shared/ui/Icone";
import { spacing } from "@/core/theme/spacing";
import { dateRelative, estLue, NIVEAU_COULEUR, type AppNotification } from "../models/Notification";

type Props = {
  notification: AppNotification;
  selectionnee: boolean;
  modeSelection: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onMarquerLue: () => void;
};

export function NotificationItem({
  notification: n,
  selectionnee,
  modeSelection,
  onPress,
  onLongPress,
  onMarquerLue,
}: Props) {
  const lue = estLue(n);
  const couleur = NIVEAU_COULEUR[n.niveau] ?? colors.brand[700];

  // Two separate buttons side by side: a button inside a button is refused by the browser (web)
  return (
    <View style={[styles.carte, !lue && styles.nonLue, selectionnee && styles.selectionnee]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: selectionnee }}
        accessibilityLabel={`${lue ? "" : "Non lue. "}${n.titre}. ${n.message}`}
        accessibilityHint={modeSelection ? "Sélectionner" : "Ouvrir. Appui long pour sélectionner."}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        style={({ pressed }) => [styles.zone, pressed && styles.appuye]}
      >
        {modeSelection && !lue ? (
          <View style={[styles.case, selectionnee && styles.caseCochee]}>
            {selectionnee ? <Icone nom="checkmark" actif taille={15} couleur={colors.white} /> : null}
          </View>
        ) : (
          <View style={[styles.point, { backgroundColor: lue ? "transparent" : couleur }]} />
        )}

        <View style={styles.corps}>
          <View style={styles.ligne}>
            <Text style={[styles.titre, !lue && styles.titreNonLu]} numberOfLines={2}>
              {n.titre}
            </Text>
            <Text style={styles.date}>{dateRelative(n.createdAt)}</Text>
          </View>
          <Text style={styles.message} numberOfLines={3}>
            {n.message}
          </Text>
        </View>
      </Pressable>
      {!lue && !modeSelection ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Marquer « ${n.titre} » comme lue`}
          hitSlop={8}
          onPress={onMarquerLue}
          style={styles.lien}
        >
          <Text style={styles.lienTexte}>Marquer comme lu</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    gap: spacing.xs,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
  },
  nonLue: { backgroundColor: colors.background.soft, borderColor: colors.brand[100] },
  selectionnee: { borderColor: colors.brand[700], borderWidth: 2 },
  appuye: { opacity: 0.75 },
  zone: { flexDirection: "row", gap: spacing.md },
  point: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  case: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  caseCochee: { backgroundColor: colors.brand[700], borderColor: colors.brand[700] },
  corps: { flex: 1, gap: spacing.xs },
  ligne: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  titre: { flex: 1, color: colors.text.DEFAULT, fontSize: taille.corps, fontWeight: "500" },
  titreNonLu: { fontWeight: "700" },
  date: { color: colors.text.muted, fontSize: taille.petit },
  message: { color: colors.text.muted, fontSize: taille.petit },
  lien: { alignSelf: "flex-start", marginLeft: 10 + spacing.md, paddingVertical: 4 },
  lienTexte: { color: colors.brand[700], fontWeight: "700", fontSize: taille.petit },
});
