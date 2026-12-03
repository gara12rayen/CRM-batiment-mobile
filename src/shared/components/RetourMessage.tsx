import { StyleSheet } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import type { Retour } from "@/shared/hooks/useActions";

/** Green (done) or red (refused) message after an action; a tap hides it when `onFermer` is given. */
export function RetourMessage({
  retour,
  onFermer,
}: {
  retour: Retour | null;
  onFermer?: () => void;
}) {
  if (!retour) return null;
  const succes = retour.type === "succes";
  return (
    <Pressable
      accessibilityRole="alert"
      accessibilityHint={onFermer ? "Toucher pour fermer" : undefined}
      disabled={!onFermer}
      onPress={onFermer}
      style={[styles.bloc, succes ? styles.succes : styles.echec]}
    >
      <Text style={[styles.texte, succes ? styles.succesTexte : styles.echecTexte]}>
        {retour.texte}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bloc: { borderRadius: 12, padding: spacing.md },
  succes: { backgroundColor: colors.status.successSoft },
  echec: { backgroundColor: colors.status.errorSoft },
  texte: { fontWeight: "600" },
  succesTexte: { color: colors.status.success },
  echecTexte: { color: colors.status.errorText },
});
