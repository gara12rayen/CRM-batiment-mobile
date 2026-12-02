import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors, ombre, radius, spacing } from "@/core/theme";
import { Puce, type TonPuce } from "./Puce";

/** White rounded card (radius 16, soft shadow). */
export function Carte({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.carte, style]}>{children}</View>;
}

/** One line of a card: title, grey detail, optional status word on the right. */
export function LigneCarte({
  titre,
  detail,
  puce,
  ton,
  separateur,
  onPress,
}: {
  titre: string;
  detail?: string;
  puce?: string;
  ton?: TonPuce;
  /** Thin line above (every line but the first) */
  separateur?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.ligne, separateur && styles.sep, pressed && styles.appuye]}
    >
      <View style={styles.textes}>
        <Text style={styles.titre}>{titre}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      {puce ? <Puce texte={puce} ton={ton} /> : null}
    </Pressable>
  );
}

export type Teinte = keyof typeof colors.teintes;

/**
 * KPI tile of the home grid: label, big value, small detail (red when late).
 * `teinte`: soft colour of the subject (money green, quotes blue, to-do amber, late red…).
 */
export function TuileChiffre({
  libelle,
  valeur,
  detail,
  alerte,
  teinte = "neutre",
  onPress,
}: {
  libelle: string;
  valeur: string;
  detail?: string;
  alerte?: boolean;
  teinte?: Teinte;
  onPress?: () => void;
}) {
  const t = colors.teintes[teinte];
  const colore = teinte !== "neutre";
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${libelle} : ${valeur}${detail ? `, ${detail}` : ""}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tuile,
        colore && { backgroundColor: t.fond, shadowOpacity: 0, elevation: 0 },
        pressed && styles.appuye,
      ]}
    >
      <Text style={[styles.detail, colore && styles.libelleColore]}>{libelle}</Text>
      <Text style={[styles.valeur, { color: t.texte }]} numberOfLines={1} adjustsFontSizeToFit>
        {valeur}
      </Text>
      {detail ? (
        <Text style={[styles.detail, colore && styles.libelleColore, alerte && styles.alerte]}>
          {detail}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** Large text action of a 2-column grid (chef home). `principal` = blue. */
export function TuileAction({
  libelle,
  principal,
  onPress,
}: {
  libelle: string;
  principal?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        principal && styles.actionPrincipale,
        pressed && styles.appuye,
      ]}
    >
      <Text style={[styles.actionTexte, principal && styles.actionTextePrincipal]}>{libelle}</Text>
    </Pressable>
  );
}

/** Two equal columns, wrapping. */
export function Grille({ children }: { children: ReactNode }) {
  return <View style={styles.grille}>{children}</View>;
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 12,
    ...ombre,
  },
  ligne: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  sep: { borderTopWidth: 1, borderTopColor: colors.border.DEFAULT, paddingTop: 12 },
  appuye: { opacity: 0.75 },
  textes: { flex: 1, gap: 1 },
  titre: { color: colors.text.DEFAULT, fontSize: 16, fontWeight: "700" },
  detail: { color: colors.text.muted, fontSize: 14 },
  alerte: { color: colors.status.errorText, fontWeight: "700" },
  libelleColore: { color: "#334155", fontWeight: "600" },
  grille: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tuile: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    padding: 14,
    gap: 2,
    ...ombre,
  },
  valeur: { color: colors.text.DEFAULT, fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  action: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.surface.DEFAULT,
    ...ombre,
  },
  actionPrincipale: { backgroundColor: colors.brand[700] },
  actionTexte: { color: colors.text.DEFAULT, fontSize: 15, fontWeight: "700", textAlign: "center" },
  actionTextePrincipal: { color: colors.white },
});
