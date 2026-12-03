import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { aujourdHui, lireJour } from "@/shared/utils/dates";
import { formatDate } from "@/shared/utils/format";
import { messageDateProposee, resumePlanning, type Mission } from "../models/Mission";

type Props = {
  mission: Mission;
  confirmable: boolean;
  proposable: boolean;
  enCours: string | null;
  onConfirmer: () => void;
  /** Answers true when the API accepted the date (the field is then emptied) */
  onProposer: (jour: string) => Promise<boolean>;
};

/** Installation date: the office's wish, my proposal, the confirmed day; confirm or propose. */
export function PlanningCarte({
  mission: m,
  confirmable,
  proposable,
  enCours,
  onConfirmer,
  onProposer,
}: Props) {
  const [texte, setTexte] = useState("");
  const [tente, setTente] = useState(false);
  const message = messageDateProposee(lireJour(texte), aujourdHui());

  const proposer = async () => {
    setTente(true);
    const jour = lireJour(texte);
    if (message || !jour) return;
    if (await onProposer(jour)) {
      setTexte("");
      setTente(false);
    }
  };

  return (
    <View style={styles.carte}>
      <Text style={styles.section}>Planification</Text>
      <Text style={styles.texte}>{resumePlanning(m, formatDate)}</Text>
      <Ligne label="Souhaitée par le bureau" valeur={m.dateSouhaitee} />
      <Ligne label="Ma proposition" valeur={m.dateProposee} />
      <Ligne label="Confirmée" valeur={m.dateConfirmee} />
      {m.noteAttribution ? (
        <Text style={styles.note}>Note du bureau : {m.noteAttribution}</Text>
      ) : null}

      {confirmable && m.dateSouhaitee ? (
        <Pressable
          accessibilityRole="button"
          disabled={enCours !== null}
          onPress={onConfirmer}
          style={[styles.bouton, styles.primaire, enCours !== null && styles.attenue]}
        >
          <Text style={styles.primaireTexte}>
            {enCours === "dates/confirmer" ? "…" : `Confirmer le ${formatDate(m.dateSouhaitee)}`}
          </Text>
        </Pressable>
      ) : null}

      {proposable ? (
        <View style={styles.proposition}>
          <Text style={styles.label}>Proposer une autre date (JJ/MM/AAAA)</Text>
          <View style={styles.rangee}>
            <TextInput
              value={texte}
              onChangeText={setTexte}
              placeholder="05/12/2026"
              placeholderTextColor={colors.text.muted}
              keyboardType="numbers-and-punctuation"
              style={[styles.input, tente && message && styles.inputErreur]}
              accessibilityLabel="Date proposée"
            />
            <Pressable
              accessibilityRole="button"
              disabled={enCours !== null || !texte.trim()}
              onPress={() => void proposer()}
              style={[
                styles.bouton,
                styles.outline,
                (enCours !== null || !texte.trim()) && styles.attenue,
              ]}
            >
              <Text style={styles.outlineTexte}>
                {enCours === "dates/proposer" ? "…" : "Proposer"}
              </Text>
            </Pressable>
          </View>
          {tente && message ? <Text style={styles.erreur}>{message}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

function Ligne({ label, valeur }: { label: string; valeur: string | null }) {
  if (!valeur) return null;
  return (
    <View style={styles.ligne}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.valeur}>{formatDate(valeur)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  section: { fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  texte: { color: colors.text.DEFAULT },
  note: { color: colors.text.muted, fontStyle: "italic" },
  ligne: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  valeur: { color: colors.text.DEFAULT, fontWeight: "600" },
  proposition: { gap: spacing.xs, marginTop: spacing.sm },
  label: { color: colors.text.muted, fontSize: taille.petit },
  rangee: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
  },
  inputErreur: { borderColor: colors.status.error },
  erreur: { color: colors.status.error, fontSize: taille.legende },
  bouton: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  primaire: { backgroundColor: colors.rubrique.chantier.fort, marginTop: spacing.sm },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  outline: { borderWidth: 1, borderColor: colors.border.DEFAULT },
  outlineTexte: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  attenue: { opacity: 0.5 },
});
