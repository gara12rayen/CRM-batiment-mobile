import { useEffect, useState } from "react";
import { taille } from "@/core/theme/taille";
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { IconeBouton } from "@/shared/ui/IconeBouton";

/** Usual limit of the API (motif: MaxLength 1000); some routes accept less (`max`). */
const MAX = 1000;

type Props = {
  visible: boolean;
  enCours: boolean;
  titre: string;
  /** Text of the confirm button (e.g. « Refuser la livraison ») */
  bouton: string;
  placeholder?: string;
  /** Longest reason accepted by the route (1000 by default) */
  max?: number;
  onFermer: () => void;
  onConfirmer: (motif: string) => void;
};

/**
 * Refusal with a REQUIRED reason (same rule as the API): customer refusal of a quote,
 * rejected paper signature, refused delivery or supplier invoice. One component for all.
 */
export function MotifModal({
  visible,
  enCours,
  titre,
  bouton,
  placeholder,
  max = MAX,
  onFermer,
  onConfirmer,
}: Props) {
  const [motif, setMotif] = useState("");
  useEffect(() => {
    if (visible) setMotif("");
  }, [visible]);

  const valide = motif.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFermer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <Text style={styles.title}>{titre}</Text>
          <Text style={styles.label}>Motif (obligatoire)</Text>
          <TextInput
            value={motif}
            onChangeText={setMotif}
            maxLength={max}
            multiline
            placeholder={placeholder}
            placeholderTextColor={colors.text.muted}
            style={styles.input}
            accessibilityLabel="Motif"
          />
          <Text style={styles.compteur}>
            {motif.length}/{max}
          </Text>

          <Pressable
            accessibilityRole="button"
            disabled={!valide || enCours}
            onPress={() => onConfirmer(motif.trim())}
            style={[styles.button, styles.danger, (!valide || enCours) && styles.dim]}
          >
            <Text style={styles.primaryText}>{enCours ? "Enregistrement…" : bouton}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={enCours}
            onPress={onFermer}
            style={[styles.button, styles.outline]}
          >
            <IconeBouton libelle="Annuler" texteStyle={styles.outlineText} />
            <Text style={styles.outlineText}>Annuler</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.45)" },
  sheet: {
    backgroundColor: colors.surface.DEFAULT,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing["2xl"],
  },
  title: { fontSize: taille.corps, fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  label: { fontSize: taille.petit, color: colors.text.muted },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: taille.corps,
    color: colors.text.DEFAULT,
    textAlignVertical: "top",
  },
  compteur: { fontSize: taille.legende, color: colors.text.muted, textAlign: "right" },
  button: {
    flexDirection: "row",
    gap: 8,
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  danger: { backgroundColor: colors.status.error },
  outline: { borderWidth: 1, borderColor: colors.border.DEFAULT },
  dim: { opacity: 0.5 },
  primaryText: { color: colors.white, fontWeight: "700" },
  outlineText: { color: colors.text.DEFAULT, fontWeight: "600" },
});
