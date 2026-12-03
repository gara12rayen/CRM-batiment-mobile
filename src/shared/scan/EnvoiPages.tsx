import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { ScanPages } from "./ScanPages";
import type { EnvoiScan } from "./useEnvoiScan";

type Props = {
  envoiScan: EnvoiScan;
  titre: string;
  aide: string;
  /** Button text, e.g. « Envoyer le PV signé » (the page count is added) */
  libelle: string;
  /** The document cannot be sent (wrong status…): the button stays disabled */
  bloque?: boolean;
  onEnvoyer: () => void;
};

/** Step « pages » of a signed document: scan, reorder, then one button to send the PDF. */
export function EnvoiPages({ envoiScan: e, titre, aide, libelle, bloque, onEnvoyer }: Props) {
  const n = e.scan.pages.length;
  const inactif = bloque || !n || e.occupe;
  return (
    <View style={styles.bloc}>
      <Text style={styles.titre}>{titre}</Text>
      <Text style={styles.aide}>{aide}</Text>
      <ScanPages scan={e.scan} />
      {e.erreur ? <ErrorMessage message={e.erreur} /> : null}
      <Pressable
        accessibilityRole="button"
        disabled={inactif}
        onPress={onEnvoyer}
        style={[styles.bouton, inactif && styles.attenue]}
      >
        <Text style={styles.boutonTexte}>
          {e.envoi ? "Envoi du PDF…" : `${libelle} (${n} page${n > 1 ? "s" : ""})`}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: spacing.md },
  titre: { fontWeight: "700", fontSize: taille.corps, color: colors.text.DEFAULT },
  aide: { color: colors.text.muted },
  bouton: {
    backgroundColor: colors.brand[700],
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  attenue: { opacity: 0.5 },
});
