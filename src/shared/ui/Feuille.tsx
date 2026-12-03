import type { ReactNode } from "react";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/core/theme/colors";
import { radius, spacing } from "@/core/theme/spacing";
import { Appuyable } from "./Appuyable";
import { Text } from "./Text";

/**
 * « Sheet »: one white surface for a group of rows, thin lines between them (no card per
 * item). Rows of a FlatList use `premier` / `dernier` to draw the same sheet row by row.
 */
export function Feuille({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.feuille, style]}>{children}</View>;
}

type Ligne = {
  titre: string;
  /** Grey line under the title */
  detail?: string | null;
  /** Right column: main value (amount, date, %), small grey line under it */
  valeur?: string | null;
  sousValeur?: string | null;
  /** Thin status bar on the left (red late, blue in progress, grey not started…) */
  statut?: string | null;
  /** Colour of the value (red when late) */
  couleurValeur?: string;
  /** Extra content under the texts (ruler, badges…) */
  enDessous?: ReactNode;
  /** Small badge beside the title */
  badge?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Inside a FlatList: first / last row of the sheet (rounded corners, border) */
  premier?: boolean;
  dernier?: boolean;
  /** Inside a <Feuille>: line above (every row but the first) */
  separateur?: boolean;
};

export function LigneFeuille(p: Ligne) {
  const seule = p.premier !== undefined || p.dernier !== undefined;
  const contenu = (
    <>
      {p.statut ? <View style={[styles.statut, { backgroundColor: p.statut }]} /> : null}
      <View style={styles.textes}>
        <View style={styles.titreLigne}>
          <Text style={styles.titre} numberOfLines={1}>
            {p.titre}
          </Text>
          {p.badge}
        </View>
        {p.detail ? (
          <Text style={styles.detail} numberOfLines={2}>
            {p.detail}
          </Text>
        ) : null}
        {p.enDessous}
      </View>
      {p.valeur || p.sousValeur ? (
        <View style={styles.droite}>
          {p.valeur ? (
            <Text style={[styles.valeur, p.couleurValeur ? { color: p.couleurValeur } : null]}>
              {p.valeur}
            </Text>
          ) : null}
          {p.sousValeur ? <Text style={styles.sousValeur}>{p.sousValeur}</Text> : null}
        </View>
      ) : null}
    </>
  );
  const style = [
    styles.ligne,
    seule && styles.ligneFlatList,
    seule && p.premier && styles.premier,
    seule && p.dernier && styles.dernier,
    seule && !p.premier && styles.separateurHaut,
    p.separateur && styles.separateurHaut,
  ];
  return p.onPress ? (
    <Appuyable
      accessibilityRole="button"
      accessibilityLabel={p.accessibilityLabel}
      onPress={p.onPress}
      style={style}
      echelle={0.985}
    >
      {contenu}
    </Appuyable>
  ) : (
    <View style={style}>{contenu}</View>
  );
}

/** Heading of a block: name on the left, link or count on the right. */
export function TitreSection({
  titre,
  droite,
  onDroite,
  style,
}: {
  titre: string;
  droite?: string;
  onDroite?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.section, style]}>
      <Text style={styles.sectionTitre} accessibilityRole="header">
        {titre}
      </Text>
      {droite ? (
        <Text
          style={[styles.sectionDroite, onDroite && styles.lien]}
          onPress={onDroite}
          suppressHighlighting
        >
          {droite}
        </Text>
      ) : null}
    </View>
  );
}

/** Small grey group label inside a list (« En retard 2 »). */
export function LibelleGroupe({ texte, nombre }: { texte: string; nombre?: number }) {
  return (
    <View style={styles.groupe}>
      <Text style={styles.groupeTexte}>{texte}</Text>
      {nombre !== undefined ? <Text style={styles.groupeTexte}>{nombre}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  feuille: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg - 2,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border.DEFAULT,
    overflow: "hidden",
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    backgroundColor: colors.surface.DEFAULT,
  },
  ligneFlatList: {
    borderLeftWidth: StyleSheet.hairlineWidth * 2,
    borderRightWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border.DEFAULT,
  },
  premier: {
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopLeftRadius: radius.lg - 2,
    borderTopRightRadius: radius.lg - 2,
  },
  dernier: {
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    borderBottomLeftRadius: radius.lg - 2,
    borderBottomRightRadius: radius.lg - 2,
  },
  separateurHaut: {
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: colors.border.DEFAULT,
  },
  statut: { width: 3, alignSelf: "stretch", borderRadius: 2 },
  textes: { flex: 1, minWidth: 0, gap: 2 },
  titreLigne: { flexDirection: "row", alignItems: "center", gap: 8 },
  titre: { flexShrink: 1, fontSize: taille.corps, fontWeight: "700", color: colors.text.DEFAULT },
  detail: { fontSize: taille.petit, color: colors.text.muted },
  droite: { alignItems: "flex-end", gap: 1 },
  valeur: {
    fontSize: taille.petit,
    fontWeight: "700",
    color: colors.text.DEFAULT,
    fontVariant: ["tabular-nums"],
  },
  sousValeur: { fontSize: taille.legende, color: colors.text.muted, fontVariant: ["tabular-nums"] },
  section: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: 8,
  },
  sectionTitre: { fontSize: taille.sousTitre, fontWeight: "800", color: colors.text.DEFAULT },
  sectionDroite: { fontSize: taille.petit, fontWeight: "700", color: colors.text.muted },
  lien: { color: colors.brand[700] },
  groupe: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginTop: spacing.md,
    marginBottom: 6,
  },
  groupeTexte: { fontSize: taille.petit, fontWeight: "700", color: colors.text.muted },
});
