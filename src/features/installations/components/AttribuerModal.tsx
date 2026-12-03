import { useEffect, useState } from "react";
import { taille } from "@/core/theme/taille";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { lireJour } from "@/shared/utils/dates";
import type { Installateur } from "../models/Installation";
import { IconeBouton } from "@/shared/ui/IconeBouton";

type Props = {
  visible: boolean;
  enCours: boolean;
  installateurs: Installateur[] | null;
  onFermer: () => void;
  onConfirmer: (corps: {
    sousTraitantId: number;
    note?: string | null;
    dateSouhaitee?: string;
  }) => void;
};

/** « Attribuer un installateur » : choice (mark, current missions), note and wished date. */
export function AttribuerModal({ visible, enCours, installateurs, onFermer, onConfirmer }: Props) {
  const [choix, setChoix] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (visible) {
      setChoix(null);
      setNote("");
      setDate("");
    }
  }, [visible]);

  const jour = lireJour(date);
  const dateInvalide = jour === undefined;
  const valide = choix !== null && !dateInvalide;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFermer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.fond}
      >
        <View style={styles.feuille}>
          <Text style={styles.titre}>Attribuer un installateur</Text>
          {installateurs === null ? (
            <ActivityIndicator color={colors.rubrique.chantier.fort} />
          ) : null}
          {installateurs?.length === 0 ? (
            <Text style={styles.muted}>
              Aucun installateur actif. Ajoutez-en un sur le site web (sous-traitants).
            </Text>
          ) : null}
          <ScrollView style={styles.choix} contentContainerStyle={styles.choixContenu}>
            {installateurs?.map((i) => {
              const actif = i.id === choix;
              return (
                <Pressable
                  key={i.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif, disabled: !i.aUnCompte }}
                  disabled={!i.aUnCompte}
                  onPress={() => setChoix(i.id)}
                  style={[
                    styles.option,
                    actif && styles.optionActive,
                    !i.aUnCompte && styles.attenue,
                  ]}
                >
                  <Text style={styles.nom}>{i.nom}</Text>
                  <Text style={styles.muted}>
                    {i.noteMoyenne !== null
                      ? `Note ${i.noteMoyenne.toFixed(1).replace(".", ",")}/5 (${i.nbNotes} avis)`
                      : "Pas encore noté"}
                    {` · ${i.missionsEnCours} mission(s) en cours`}
                    {i.specialite ? ` · ${i.specialite}` : ""}
                    {!i.aUnCompte ? " · sans compte (ne peut pas recevoir la mission)" : ""}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={styles.label}>Date souhaitée (JJ/MM/AAAA, facultatif)</Text>
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="25/12/2026"
            placeholderTextColor={colors.text.muted}
            keyboardType="numbers-and-punctuation"
            style={[styles.input, dateInvalide && styles.inputErreur]}
            accessibilityLabel="Date souhaitée"
          />
          {dateInvalide ? <Text style={styles.erreur}>Date invalide.</Text> : null}
          <Text style={styles.label}>Note pour l’installateur (facultatif)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            maxLength={1000}
            multiline
            placeholder="Accès, horaires du client…"
            placeholderTextColor={colors.text.muted}
            style={[styles.input, styles.multiligne]}
            accessibilityLabel="Note pour l’installateur"
          />
          <Pressable
            accessibilityRole="button"
            disabled={!valide || enCours}
            onPress={() =>
              choix !== null &&
              onConfirmer({
                sousTraitantId: choix,
                note: note.trim() || null,
                ...(jour ? { dateSouhaitee: jour } : {}),
              })
            }
            style={[styles.bouton, styles.primaire, (!valide || enCours) && styles.attenue]}
          >
            <Text style={styles.primaireTexte}>{enCours ? "Envoi…" : "Proposer la mission"}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={enCours}
            onPress={onFermer}
            style={[styles.bouton, styles.outline]}
          >
            <IconeBouton libelle="Annuler" texteStyle={styles.outlineTexte} />
            <Text style={styles.outlineTexte}>Annuler</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.45)" },
  feuille: {
    backgroundColor: colors.surface.DEFAULT,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing["2xl"],
    maxHeight: "92%",
  },
  titre: { fontSize: taille.corps, fontWeight: "700", color: colors.text.DEFAULT },
  choix: { maxHeight: 260 },
  choixContenu: { gap: spacing.sm },
  option: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    gap: 2,
  },
  optionActive: {
    borderColor: colors.rubrique.chantier.fort,
    borderWidth: 2,
    backgroundColor: colors.rubrique.chantier.doux,
  },
  nom: { fontWeight: "700", color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.legende },
  label: { fontSize: taille.petit, color: colors.text.muted, marginTop: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
  },
  multiligne: { minHeight: 72, textAlignVertical: "top" },
  inputErreur: { borderColor: colors.status.error },
  erreur: { color: colors.status.error, fontSize: taille.legende },
  bouton: {
    flexDirection: "row",
    gap: 8,
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaire: { backgroundColor: colors.rubrique.chantier.fort, marginTop: spacing.sm },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  outline: { borderWidth: 1, borderColor: colors.border.DEFAULT },
  outlineTexte: { color: colors.text.DEFAULT, fontWeight: "600" },
  attenue: { opacity: 0.5 },
});
