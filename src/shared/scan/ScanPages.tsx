import { Image, StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { AutorisationRefusee } from "@/shared/permissions/AutorisationRefusee";
import { MAX_PAGES } from "./pdfPages";
import type { useScanPages } from "./useScanPages";

/** Pages of a scan: thumbnails in order, « monter » / « retirer », « Ajouter une page ». */
export function ScanPages({ scan }: { scan: ReturnType<typeof useScanPages> }) {
  return (
    <View style={styles.bloc}>
      {scan.pages.map((p, i) => (
        <View key={`${p.uri}-${i}`} style={styles.page}>
          <Image
            source={{ uri: p.uri }}
            style={styles.vignette}
            accessibilityLabel={`Page ${i + 1}`}
          />
          <View style={styles.infos}>
            <Text style={styles.titre}>Page {i + 1}</Text>
            {p.taille ? <Text style={styles.muted}>{Math.round(p.taille / 1024)} Ko</Text> : null}
            <View style={styles.actions}>
              {i > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Monter la page ${i + 1}`}
                  onPress={() => scan.monter(i)}
                >
                  <Text style={styles.lien}>↑ Monter</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Retirer la page ${i + 1}`}
                onPress={() => scan.retirer(i)}
              >
                <Text style={styles.retirer}>Retirer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ))}
      {scan.refus ? <AutorisationRefusee type={scan.refus} compact /> : null}
      {scan.erreur ? <Text style={styles.erreur}>{scan.erreur}</Text> : null}
      <Pressable
        accessibilityRole="button"
        disabled={scan.plein || scan.enCours}
        onPress={() => void scan.ajouterPage()}
        style={[styles.ajouter, (scan.plein || scan.enCours) && styles.attenue]}
      >
        <Text style={styles.ajouterTexte}>
          {scan.enCours
            ? "Préparation de la page…"
            : scan.pages.length
              ? "+ Ajouter une page"
              : "Photographier la page 1"}
        </Text>
      </Pressable>
      <Text style={styles.muted}>
        Après chaque photo, recadrez sur la feuille. {MAX_PAGES} pages au maximum, assemblées en un
        seul PDF.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: spacing.sm },
  page: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.sm,
  },
  vignette: { width: 72, height: 96, borderRadius: 6, backgroundColor: colors.surface.muted },
  infos: { flex: 1, gap: 2, justifyContent: "center" },
  titre: { fontWeight: "700", color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.legende },
  actions: { flexDirection: "row", gap: spacing.md, marginTop: spacing.xs },
  lien: { color: colors.brand[700], fontWeight: "600" },
  retirer: { color: colors.status.error, fontWeight: "600" },
  erreur: { color: colors.status.error },
  ajouter: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.brand[500],
    borderRadius: 12,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  ajouterTexte: { color: colors.brand[700], fontWeight: "700" },
  attenue: { opacity: 0.5 },
});
