import { StyleSheet, View } from "react-native";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";
import { taille } from "@/core/theme/taille";
import { Icone, type NomIcone } from "./Icone";
import { IconeBouton } from "./IconeBouton";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

/**
 * Empty list: the icon of the section, what is missing, what to do next, and the button that
 * does it (« Nouveau devis »). Without `action`, only the sentence.
 */
export function EtatVide({
  icone,
  titre,
  texte,
  action,
}: {
  icone: NomIcone;
  titre: string;
  texte?: string;
  action?: { libelle: string; onPress: () => void };
}) {
  return (
    <View style={styles.zone}>
      <View style={styles.pastille}>
        <Icone nom={icone} taille={28} couleur={colors.text.muted} />
      </View>
      <Text style={styles.titre} accessibilityRole="header">
        {titre}
      </Text>
      {texte ? <Text style={styles.texte}>{texte}</Text> : null}
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
        >
          <IconeBouton libelle={action.libelle} texteStyle={styles.boutonTexte} />
          <Text style={styles.boutonTexte}>{action.libelle}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    alignItems: "center",
    paddingVertical: spacing["2xl"],
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  pastille: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface.muted,
    marginBottom: spacing.sm,
  },
  titre: {
    fontSize: taille.sousTitre,
    fontWeight: "800",
    color: colors.text.DEFAULT,
    textAlign: "center",
  },
  texte: {
    fontSize: taille.petit,
    lineHeight: 20,
    color: colors.text.muted,
    textAlign: "center",
    maxWidth: 300,
  },
  bouton: {
    marginTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: hauteur.bouton - 8,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.brand[700],
  },
  appuye: { opacity: 0.8 },
  boutonTexte: { fontSize: taille.corps, fontWeight: "800", color: colors.white },
});
