import type { ReactNode } from "react";
import { taille } from "@/core/theme/taille";
import { StyleSheet } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";
import { useAccent } from "@/shared/ui/accent";
import { Icone, type NomIcone } from "@/shared/ui/Icone";
import { iconeAction } from "@/shared/ui/iconeAction";

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /**
   * primaire: the one main action of a screen, in the colour of its section (blue sales, purple
   * job site, green follow-up); secondaire: soft version of that colour; danger: red
   */
  variante?: "primaire" | "secondaire" | "danger";
  children?: ReactNode;
  /** Icon beside the word; by default chosen from the label (« Nouveau » → +), false: none */
  icone?: NomIcone | false;
};

export function Button({
  label,
  onPress,
  disabled,
  variante = "primaire",
  children,
  icone,
}: ButtonProps) {
  const a = useAccent();
  const FOND = { primaire: a.fort, secondaire: a.doux, danger: colors.status.errorSoft };
  const ENCRE = { primaire: colors.white, secondaire: a.texte, danger: colors.status.errorText };
  const nomIcone = icone === false ? null : (icone ?? iconeAction(label));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: FOND[variante] },
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      {nomIcone ? <Icone nom={nomIcone} actif taille={20} couleur={ENCRE[variante]} /> : null}
      <Text style={[styles.label, { color: ENCRE[variante] }]}>{label}</Text>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: hauteur.bouton,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  dimmed: { opacity: 0.6 },
  label: { fontSize: taille.corps, fontWeight: "700" },
});
