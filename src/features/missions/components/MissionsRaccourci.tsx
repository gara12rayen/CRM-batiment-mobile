import { useCallback } from "react";
import { taille } from "@/core/theme/taille";
import { useRouter, type Href } from "expo-router";
import { StyleSheet } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { compterMissions } from "../services/missions.service";

/** Portal of the sous-traitant: shortcut to « Mes missions » (hidden without installer record). */
export function MissionsRaccourci() {
  const router = useRouter();
  const charger = useCallback(() => compterMissions(), []);
  const d = useDonnees(charger, "Impossible de charger vos missions.");
  const c = d.donnees;
  if (d.chargement || (!c && !d.erreur)) return null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/missions" as Href)}
      style={({ pressed }) => [
        styles.carte,
        !!c?.proposees && styles.alerte,
        pressed && styles.appuye,
      ]}
    >
      <Text style={styles.titre}>Mes missions d’installation</Text>
      <Text style={styles.texte}>
        {c ? `${c.proposees} à accepter · ${c.enCours} en cours` : (d.erreur ?? "")}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    marginTop: spacing.md,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: 2,
  },
  alerte: { borderLeftWidth: 4, borderLeftColor: colors.rubrique.chantier.fort },
  appuye: { opacity: 0.75 },
  titre: { color: colors.rubrique.chantier.fort, fontWeight: "700", fontSize: taille.corps },
  texte: { color: colors.text.muted, fontSize: taille.petit },
});
