import { StyleSheet } from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";

/** Styles shared by the three validation lists (hours, photos, reports). */
export const v = StyleSheet.create({
  bloc: { gap: spacing.sm },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: 4,
  },
  carteChoisie: {
    borderColor: colors.brand[700],
    borderWidth: 2,
    backgroundColor: colors.brand[100],
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontWeight: "700", color: colors.text.DEFAULT },
  texte: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: 13 },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.lg },
  lien: { color: colors.brand[700], fontWeight: "700" },
  danger: { color: colors.status.error, fontWeight: "700" },
  actions: { flexDirection: "row", gap: spacing.sm },
  infos: { flex: 1, gap: 2 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  bouton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  primaire: { backgroundColor: colors.brand[700] },
  primaireTexte: { color: colors.white, fontWeight: "700", textAlign: "center" },
  outline: { borderWidth: 1, borderColor: "#FCA5A5", backgroundColor: colors.surface.DEFAULT },
  attenue: { opacity: 0.5 },
  coche: { fontSize: 18, color: colors.brand[700], fontWeight: "700" },
});
