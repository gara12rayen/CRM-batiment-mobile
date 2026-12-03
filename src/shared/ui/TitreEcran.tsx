import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Text } from "./Text";
import { Icone } from "./Icone";
import { useAccent } from "./accent";
import { colors } from "@/core/theme/colors";

/**
 * Screen title in the header: a small tile in the colour of the section (blue sales, purple
 * job site, green follow-up) with its icon, then the title.
 */
export function TitreEcran({ children }: { children?: string }) {
  const a = useAccent();
  const neutre = a.part === "neutre";
  return (
    <View style={styles.ligne} accessibilityRole="header">
      <View style={[styles.tuile, { backgroundColor: neutre ? colors.surface.muted : a.doux }]}>
        <Icone nom={a.icone} actif taille={16} couleur={neutre ? colors.text.DEFAULT : a.texte} />
      </View>
      <Text style={styles.titre} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: "row", alignItems: "center", gap: 10, maxWidth: 260 },
  tuile: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  titre: {
    fontSize: taille.sousTitre,
    fontWeight: "800",
    color: colors.text.DEFAULT,
    flexShrink: 1,
  },
});
