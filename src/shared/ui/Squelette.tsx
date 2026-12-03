import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, type DimensionValue } from "react-native";
import { colors } from "@/core/theme/colors";
import { radius, spacing } from "@/core/theme/spacing";
import { useMoinsAnimations } from "./mouvement";

/** Grey bar that breathes slowly (still when the phone asks for less motion). */
function Barre({ largeur, hauteur = 12 }: { largeur: DimensionValue; hauteur?: number }) {
  return <View style={[styles.barre, { width: largeur, height: hauteur }]} />;
}

/** One opacity for the whole block, so every grey bar breathes together. */
function useRespiration() {
  const reduit = useMoinsAnimations();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduit) {
      v.setValue(1);
      return;
    }
    const boucle = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 0.45, duration: 700, useNativeDriver: true }),
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    boucle.start();
    return () => boucle.stop();
  }, [reduit, v]);
  return v;
}

/** Widths that vary from row to row, so it reads as a list and not a grid. */
const LARGEURS: DimensionValue[] = ["72%", "58%", "80%", "64%", "50%", "76%"];

/**
 * Grey placeholder of a list while it loads: the same sheet and rows as the real list
 * (title, grey line, number on the right), instead of a spinning circle.
 */
export function SqueletteListe({ lignes = 6 }: { lignes?: number }) {
  const opacite = useRespiration();
  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Chargement"
      style={[styles.feuille, { opacity: opacite }]}
    >
      {Array.from({ length: lignes }, (_, i) => (
        <View key={i} style={[styles.ligne, i > 0 && styles.separateur]}>
          <View style={styles.trait} />
          <View style={styles.textes}>
            <Barre largeur={LARGEURS[i % LARGEURS.length]} hauteur={14} />
            <Barre largeur="40%" hauteur={10} />
          </View>
          <Barre largeur={56} hauteur={14} />
        </View>
      ))}
    </Animated.View>
  );
}

/** Placeholder of a home screen: the line of key numbers, then a short list. */
export function SqueletteAccueil() {
  const opacite = useRespiration();
  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Chargement"
      style={{ opacity: opacite, gap: spacing.xl }}
    >
      <View style={styles.chiffres}>
        {[0, 1].map((i) => (
          <View key={i} style={styles.chiffre}>
            <Barre largeur="60%" hauteur={30} />
            <Barre largeur="80%" hauteur={10} />
          </View>
        ))}
      </View>
      <View style={styles.feuille}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.ligne, i > 0 && styles.separateur]}>
            <View style={styles.textes}>
              <Barre largeur={LARGEURS[i]} hauteur={14} />
              <Barre largeur="45%" hauteur={10} />
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  feuille: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
  },
  ligne: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: 16 },
  separateur: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
  },
  trait: { width: 3, alignSelf: "stretch", borderRadius: 2, backgroundColor: colors.surface.muted },
  textes: { flex: 1, gap: 8 },
  barre: { borderRadius: 6, backgroundColor: colors.surface.muted },
  chiffres: {
    flexDirection: "row",
    borderTopWidth: 2,
    borderTopColor: colors.surface.muted,
    paddingTop: 12,
  },
  chiffre: { flex: 1, gap: 8 },
});
