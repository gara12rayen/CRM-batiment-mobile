import { useCallback, useState } from "react";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { useFocusEffect } from "expo-router";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { AutorisationRefusee } from "@/shared/permissions/AutorisationRefusee";
import {
  activerPush,
  etatPush,
  MESSAGES_PUSH,
  type EtatPush,
} from "../services/push.service";

type Props = {
  /** Profile: always shown. Notifications list: only when push is not active. */
  toujours?: boolean;
};

/** State of push on this phone + the button that fits (activate / open the settings). */
export function EtatPushCarte({ toujours = false }: Props) {
  const [etat, setEtat] = useState<EtatPush | null>(null);
  const [enCours, setEnCours] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void etatPush().then(setEtat);
    }, []),
  );

  if (!etat || (etat === "active" && !toujours)) return null;
  if (etat === "refusee") return <AutorisationRefusee type="notifications" compact />;

  const activer = async () => {
    setEnCours(true);
    try {
      setEtat(await activerPush());
    } finally {
      setEnCours(false);
    }
  };

  const bouton =
    etat === "a_demander" || etat === "erreur"
      ? { label: enCours ? "Activation…" : "Activer", onPress: () => void activer() }
      : null;

  return (
    <View style={[styles.carte, etat === "active" && styles.active]}>
      <View style={styles.texte}>
        <Text style={styles.titre}>Notifications push</Text>
        <Text style={styles.message}>{MESSAGES_PUSH[etat]}</Text>
      </View>
      {bouton ? (
        <Pressable
          accessibilityRole="button"
          disabled={enCours}
          onPress={bouton.onPress}
          style={({ pressed }) => [styles.bouton, (pressed || enCours) && styles.attenue]}
        >
          <Text style={styles.boutonTexte}>{bouton.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.brand[100],
    borderRadius: 12,
    padding: spacing.md,
  },
  active: { backgroundColor: colors.status.successSoft },
  texte: { flex: 1, gap: 2 },
  titre: { color: colors.text.DEFAULT, fontWeight: "700" },
  message: { color: colors.text.muted, fontSize: taille.petit },
  bouton: {
    backgroundColor: colors.brand[700],
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  boutonTexte: { color: colors.white, fontWeight: "700", fontSize: taille.petit },
  attenue: { opacity: 0.6 },
});
