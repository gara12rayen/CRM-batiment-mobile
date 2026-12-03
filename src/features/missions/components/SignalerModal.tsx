import { useEffect, useState } from "react";
import { taille } from "@/core/theme/taille";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { SIGNALEMENT_TYPES } from "@/features/installations/models/Installation";
import { ChoixPhotos } from "@/shared/media/ChoixPhotos";
import type { FichierLocal } from "@/shared/media/media.service";
import type { NouveauSignalement } from "../viewmodels/useMissionDetailViewModel";
import { IconeBouton } from "@/shared/ui/IconeBouton";
import { CocheFiltre } from "@/shared/ui/CocheFiltre";

/** Same limits as the API (SignalerDto: description ≤ 2000, 10 photos). */
const MAX_DESCRIPTION = 2000;
const MAX_PHOTOS = 10;
const TYPES = Object.entries(SIGNALEMENT_TYPES) as [NouveauSignalement["type"], string][];

type Props = {
  visible: boolean;
  enCours: boolean;
  onFermer: () => void;
  onEnvoyer: (s: NouveauSignalement) => void;
};

/** Reserve, delay or incident on a mission, with photos; can ask the office for a SAV ticket. */
export function SignalerModal({ visible, enCours, onFermer, onEnvoyer }: Props) {
  const [type, setType] = useState<NouveauSignalement["type"]>("RESERVE");
  const [description, setDescription] = useState("");
  const [savDemande, setSavDemande] = useState(false);
  const [photos, setPhotos] = useState<FichierLocal[]>([]);

  useEffect(() => {
    if (!visible) return;
    setType("RESERVE");
    setDescription("");
    setSavDemande(false);
    setPhotos([]);
  }, [visible]);

  const valide = description.trim().length > 0 && !enCours;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFermer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.fond}
      >
        <View style={styles.feuille}>
          <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
            <Text style={styles.titre}>Signaler au bureau</Text>
            <View style={styles.puces} accessibilityRole="radiogroup">
              {TYPES.map(([cle, label]) => (
                <Pressable
                  key={cle}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: type === cle }}
                  onPress={() => setType(cle)}
                  style={[styles.puce, type === cle && styles.puceActive]}
                >
                  <CocheFiltre actif={!!(type === cle)} texteStyle={styles.puceTexteActif} />
                  <Text style={[styles.puceTexte, type === cle && styles.puceTexteActif]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={description}
              onChangeText={setDescription}
              maxLength={MAX_DESCRIPTION}
              multiline
              placeholder="Ce qui se passe, où, combien…"
              placeholderTextColor={colors.text.muted}
              style={styles.input}
              accessibilityLabel="Description"
            />
            <ChoixPhotos photos={photos} onChange={setPhotos} max={MAX_PHOTOS} />
            <View style={styles.ligne}>
              <Text style={styles.texte}>Demander un ticket SAV</Text>
              <Switch
                value={savDemande}
                onValueChange={setSavDemande}
                accessibilityLabel="Demander un ticket SAV"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={!valide}
              onPress={() =>
                onEnvoyer({ type, description: description.trim(), savDemande, photos })
              }
              style={[styles.bouton, styles.primaire, !valide && styles.attenue]}
            >
              <Text style={styles.primaireTexte}>{enCours ? "Envoi…" : "Envoyer au bureau"}</Text>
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
          </ScrollView>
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
    maxHeight: "92%",
  },
  contenu: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing["2xl"] },
  titre: { fontSize: taille.corps, fontWeight: "700", color: colors.text.DEFAULT },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  puce: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  puceActive: {
    borderColor: colors.rubrique.chantier.fort,
    backgroundColor: colors.rubrique.chantier.doux,
  },
  puceTexte: { color: colors.text.muted, fontWeight: "600" },
  puceTexteActif: { color: colors.rubrique.chantier.fort },
  input: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
    textAlignVertical: "top",
  },
  ligne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  texte: { color: colors.text.DEFAULT },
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
