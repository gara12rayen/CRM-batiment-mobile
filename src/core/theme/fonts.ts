/**
 * Plus Jakarta Sans, one family name per weight (@expo-google-fonts/plus-jakarta-sans):
 * Android ignores `fontWeight` with a custom font, so the weight picks the file.
 */
export const POLICES = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

/** « 700 », "bold", 700 → the family of that weight (unknown → regular). */
export function familleDe(poids: string | number | undefined | null): string {
  const p = poids === "bold" ? 700 : poids === "normal" || poids == null ? 400 : Number(poids);
  if (!Number.isFinite(p) || p < 450) return POLICES.regular;
  if (p < 550) return POLICES.medium;
  if (p < 650) return POLICES.semibold;
  if (p < 750) return POLICES.bold;
  return POLICES.extrabold;
}
