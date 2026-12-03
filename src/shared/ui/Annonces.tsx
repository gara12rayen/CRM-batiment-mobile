import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/core/theme/colors";
import { radius, spacing } from "@/core/theme/spacing";
import { taille } from "@/core/theme/taille";
import { annonceCourante, ecouterAnnonces, retirerAnnonce, type Annonce } from "./annonce";
import { Icone } from "./Icone";
import { useMoinsAnimations } from "./mouvement";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

const ICONE = {
  succes: { nom: "checkmark-circle", couleur: colors.status.successClair },
  info: { nom: "information-circle", couleur: colors.brand[200] },
  erreur: { nom: "alert-circle", couleur: colors.status.errorBord },
} as const;

/**
 * Bottom message after an action: night pill, coloured icon, slides up, goes away by itself
 * (or on a tap). Read aloud by the screen reader. Mounted once at the root of the app.
 */
export function Annonces() {
  const { bottom } = useSafeAreaInsets();
  const reduit = useMoinsAnimations();
  const [annonce, setAnnonce] = useState<Annonce | null>(annonceCourante());
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => ecouterAnnonces(setAnnonce), []);

  useEffect(() => {
    if (!annonce) return;
    AccessibilityInfo.announceForAccessibility?.(annonce.texte);
    y.setValue(reduit ? 1 : 0);
    if (!reduit) {
      Animated.spring(y, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 4 }).start();
    }
    const t = setTimeout(() => retirerAnnonce(annonce.id), annonce.duree);
    return () => clearTimeout(t);
  }, [annonce, reduit, y]);

  if (!annonce) return null;
  const i = ICONE[annonce.ton];
  return (
    <View pointerEvents="box-none" style={[styles.zone, { bottom: bottom + spacing.lg }]}>
      <Animated.View
        style={{
          opacity: y,
          transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        }}
      >
        <Pressable
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          accessibilityHint="Toucher pour fermer"
          onPress={() => retirerAnnonce(annonce.id)}
          style={styles.pilule}
        >
          <Icone nom={i.nom} actif taille={20} couleur={i.couleur} />
          <Text style={styles.texte}>{annonce.texte}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { position: "absolute", left: spacing.lg, right: spacing.lg, alignItems: "center" },
  pilule: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    maxWidth: 480,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.text.DEFAULT,
    shadowColor: colors.text.DEFAULT,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  texte: { flexShrink: 1, fontSize: taille.petit, fontWeight: "700", color: colors.white },
});
