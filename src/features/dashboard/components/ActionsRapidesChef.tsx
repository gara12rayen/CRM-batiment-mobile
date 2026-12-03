import { useRouter, type Href } from "expo-router";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors, radius } from "@/core/theme";
import { Grille, TuileAction } from "@/shared/ui/Carte";
import { useFileEnvoi } from "@/core/offline/useFileEnvoi";

/** Daily actions of the chef de chantier, one tap from the home screen (words only). */
const ACTIONS: { label: string; href: Href }[] = [
  { label: "Préparer un devis", href: "/devis/brouillon-chef" },
  { label: "Nouveau prospect", href: "/prospects-terrain/nouveau" },
  { label: "Nouveau ticket SAV", href: "/sav/nouveau" },
  { label: "Facture fournisseur", href: "/depenses/nouvelle" },
  { label: "Mes prospects", href: "/prospects-terrain" },
];

export function ActionsRapidesChef() {
  const router = useRouter();
  const file = useFileEnvoi();
  const attente = file.enAttente + file.refuses;
  return (
    <View style={styles.bloc}>
      <Grille>
        {ACTIONS.map((a, i) => (
          <TuileAction
            key={a.label}
            libelle={a.label}
            principal={i === 0}
            onPress={() => router.push(a.href)}
          />
        ))}
      </Grille>
      {attente ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/envois")}
          style={({ pressed }) => [styles.reseau, pressed && styles.appuye]}
        >
          <Text style={styles.reseauTexte}>
            {file.enAttente} envoi(s) attendent le réseau
            {file.refuses ? `, ${file.refuses} refusé(s)` : ""}
          </Text>
          <Text style={styles.lien}>Détails</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 12 },
  reseau: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: colors.surface.muted,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  appuye: { opacity: 0.75 },
  reseauTexte: { flex: 1, fontSize: taille.petit, fontWeight: "600", color: colors.text.DEFAULT },
  lien: { fontSize: taille.petit, fontWeight: "700", color: colors.brand[700] },
});
