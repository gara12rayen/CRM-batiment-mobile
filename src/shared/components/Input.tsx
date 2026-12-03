import { StyleSheet, type TextInputProps } from "react-native";
import { taille } from "@/core/theme/taille";
import { TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";

export function Input(props: TextInputProps) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={colors.text.muted}
      style={[styles.input, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: hauteur.champ,
    backgroundColor: colors.surface.DEFAULT,
    borderColor: colors.border.strong,
    borderRadius: radius.md,
    borderWidth: 1.5,
    color: colors.text.DEFAULT,
    fontSize: taille.corps,
    paddingHorizontal: spacing.md,
  },
});
