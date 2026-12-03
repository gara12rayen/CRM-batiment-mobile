import { useEffect, useRef, useState } from "react";
import { taille } from "@/core/theme/taille";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { colors } from "@/core/theme/colors";
import { DUREE, useMoinsAnimations } from "./mouvement";
import { Text } from "./Text";

/**
 * Site measuring tools of BATILIA: the figures of the day under a dark rule (like a tape),
 * progress as a graduated ruler, and the steps of a file as a line of points.
 */

/** Number that counts up to its value once (or shows it at once with reduced motion). */
function NombreAnime({ valeur, style }: { valeur: number; style: object[] }) {
  const reduit = useMoinsAnimations();
  const [affiche, setAffiche] = useState(reduit ? valeur : 0);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduit || valeur <= 0) {
      setAffiche(valeur);
      return;
    }
    v.setValue(0);
    const id = v.addListener(({ value }) => setAffiche(Math.round(value)));
    Animated.timing(v, {
      toValue: valeur,
      duration: DUREE.longue,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => v.removeListener(id);
  }, [valeur, reduit, v]);
  return <Text style={style}>{affiche}</Text>;
}

export type Chiffre = {
  /** A count (it counts up), a ready text (« 48 250 € », « 38 % ») or null (not loaded) */
  valeur: number | string | null;
  libelle: string;
  /** Red when it is a delay / a problem */
  alerte?: boolean;
  onPress?: () => void;
};

/** Figures of the day: big tabular numbers side by side, a dark rule above, thin lines between. */
export function ChiffresDuJour({ chiffres }: { chiffres: Chiffre[] }) {
  return (
    <View style={styles.jour}>
      {chiffres.map((c, i) => (
        <Pressable
          key={c.libelle}
          style={({ pressed }) => [
            styles.case,
            i > 0 && styles.caseSuite,
            pressed && styles.appuye,
          ]}
          accessibilityLabel={`${c.valeur ?? "inconnu"} ${c.libelle}`}
          accessibilityRole={c.onPress ? "button" : "text"}
          disabled={!c.onPress}
          onPress={c.onPress}
        >
          {c.valeur === null ? (
            <Text style={[styles.nombre, styles.inconnu]}>—</Text>
          ) : typeof c.valeur === "string" ? (
            <Text
              style={[styles.nombre, styles.texteChiffre, c.alerte && styles.alerte]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {c.valeur}
            </Text>
          ) : (
            <NombreAnime
              valeur={c.valeur}
              style={[styles.nombre, c.alerte && c.valeur > 0 ? styles.alerte : {}]}
            />
          )}
          <Text style={styles.libelle}>{c.libelle}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Progress as a graduated ruler (ticks every 10 %), the filled part slides in once. */
export function RegleAvancement({
  pourcentage,
  couleur = colors.brand[700],
}: {
  pourcentage: number;
  couleur?: string;
}) {
  const p = Math.max(0, Math.min(100, pourcentage));
  const reduit = useMoinsAnimations();
  const v = useRef(new Animated.Value(reduit ? p : 0)).current;
  const [largeur, setLargeur] = useState(0);
  useEffect(() => {
    if (reduit) {
      v.setValue(p);
      return;
    }
    Animated.timing(v, {
      toValue: p,
      duration: DUREE.longue,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [p, reduit, v]);
  return (
    <View
      style={styles.regle}
      onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: p }}
    >
      {Array.from({ length: 11 }, (_, i) => (
        <View
          key={i}
          style={[styles.graduation, { left: (largeur * i) / 10 - (i === 10 ? 1 : 0) }]}
        />
      ))}
      <Animated.View
        style={[
          styles.rempli,
          {
            backgroundColor: couleur,
            width: v.interpolate({ inputRange: [0, 100], outputRange: [0, largeur] }),
          },
        ]}
      />
    </View>
  );
}

/** Steps of a file (quote, job site…): points joined by a line, done ones in blue. */
export function FriseEtapes({ etapes, courante }: { etapes: string[]; courante: number }) {
  return (
    <View accessibilityLabel={`Étape ${courante + 1} sur ${etapes.length} : ${etapes[courante]}`}>
      <View style={styles.frise}>
        {etapes.map((e, i) => (
          <View key={e} style={[styles.etape, i === etapes.length - 1 && styles.etapeFin]}>
            <View style={[styles.point, i <= courante && styles.pointFait]} />
            {i < etapes.length - 1 ? (
              <View style={[styles.trait, i < courante && styles.traitFait]} />
            ) : null}
          </View>
        ))}
      </View>
      <View style={styles.libelles}>
        {etapes.map((e, i) => (
          <Text
            key={e}
            style={[styles.libelleEtape, i === courante && styles.libelleCourant]}
            numberOfLines={1}
          >
            {e}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  jour: { flexDirection: "row", borderTopWidth: 2, borderTopColor: colors.text.DEFAULT },
  case: { flex: 1, paddingTop: 10, gap: 2 },
  caseSuite: { paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: colors.border.DEFAULT },
  nombre: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: -1,
    color: colors.text.DEFAULT,
    fontVariant: ["tabular-nums"],
  },
  inconnu: { color: colors.text.muted },
  texteChiffre: { fontSize: taille.grand },
  appuye: { opacity: 0.6 },
  alerte: { color: colors.status.errorText },
  libelle: { fontSize: taille.petit, fontWeight: "600", color: colors.text.muted },
  regle: {
    height: 10,
    marginTop: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.border.DEFAULT,
  },
  graduation: {
    position: "absolute",
    bottom: 0,
    width: 1,
    height: 6,
    backgroundColor: colors.border.DEFAULT,
  },
  rempli: { position: "absolute", left: 0, bottom: -2, height: 2 },
  frise: { flexDirection: "row", alignItems: "center" },
  etape: { flex: 1, flexDirection: "row", alignItems: "center" },
  etapeFin: { flex: 0 },
  point: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border.DEFAULT },
  pointFait: { backgroundColor: colors.brand[700] },
  trait: { flex: 1, height: 2, backgroundColor: colors.border.DEFAULT },
  traitFait: { backgroundColor: colors.brand[700] },
  libelles: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  libelleEtape: {
    fontSize: taille.legende,
    fontWeight: "600",
    color: colors.text.muted,
    maxWidth: 90,
  },
  libelleCourant: { color: colors.text.DEFAULT, fontWeight: "800" },
});
