import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { IconeCloche } from "./IconeCloche";

type Props = {
  visible: boolean;
  enCours: boolean;
  onActiver: () => void;
  onPlusTard: () => void;
};

/**
 * Our explanation BEFORE the system question: the user knows why we ask.
 * (A refusal at the system question is hard to undo: it goes through the phone settings.)
 */
export function AutorisationNotificationsModal({ visible, enCours, onActiver, onPlusTard }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onPlusTard}>
      <View style={styles.fond}>
        <View style={styles.carte} accessibilityViewIsModal>
          <View style={styles.icone}>
            <IconeCloche taille={30} couleur={colors.brand[700]} />
          </View>
          <Text style={styles.titre}>Activer les notifications ?</Text>
          <Text style={styles.texte}>
            Vous serez prévenu tout de suite, même application fermée :
          </Text>
          <View style={styles.liste}>
            <Text style={styles.point}>• un devis signé ou refusé par un client</Text>
            <Text style={styles.point}>• une tâche, une photo ou un rapport sur vos chantiers</Text>
            <Text style={styles.point}>• un ticket SAV ou une demande qui vous est confiée</Text>
          </View>
          <Text style={styles.petit}>
            Vous pourrez changer d’avis à tout moment dans votre profil ou les réglages du
            téléphone.
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={enCours}
            onPress={onActiver}
            style={({ pressed }) => [
              styles.bouton,
              styles.primaire,
              (pressed || enCours) && styles.attenue,
            ]}
          >
            <Text style={styles.primaireTexte}>
              {enCours ? "Activation…" : "Activer les notifications"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={enCours}
            onPress={onPlusTard}
            style={styles.bouton}
          >
            <Text style={styles.secondaireTexte}>Plus tard</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: "rgba(7,17,31,0.55)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  icone: {
    alignSelf: "center",
    backgroundColor: colors.brand[100],
    borderRadius: 999,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  titre: { color: colors.text.DEFAULT, fontSize: 20, fontWeight: "700", textAlign: "center" },
  texte: { color: colors.text.DEFAULT, fontSize: 15 },
  liste: { gap: spacing.xs, paddingLeft: spacing.xs },
  point: { color: colors.text.DEFAULT, fontSize: 14 },
  petit: { color: colors.text.muted, fontSize: 13, marginTop: spacing.xs },
  bouton: {
    borderRadius: 10,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  primaire: { backgroundColor: colors.brand[700], marginTop: spacing.md },
  primaireTexte: { color: colors.white, fontWeight: "700", fontSize: 15 },
  secondaireTexte: { color: colors.text.muted, fontWeight: "600", fontSize: 15 },
  attenue: { opacity: 0.7 },
});
