import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** primaire: the one main action of a screen (blue); secondaire: light blue; danger: red */
  variante?: "primaire" | "secondaire" | "danger";
  children?: ReactNode;
};

const FOND = { primaire: colors.brand[700], secondaire: colors.brand[100], danger: colors.status.errorSoft };
const ENCRE = { primaire: colors.white, secondaire: colors.brand[800], danger: colors.status.errorText };

export function Button({ label, onPress, disabled, variante = "primaire", children }: ButtonProps) {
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
      <Text style={[styles.label, { color: ENCRE[variante] }]}>{label}</Text>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: hauteur.bouton,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  dimmed: { opacity: 0.6 },
  label: { fontSize: 16, fontWeight: "700" },
});
