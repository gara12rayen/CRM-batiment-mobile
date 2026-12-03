import { ActivityIndicator, StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors, hauteur, ombre, radius, spacing } from "@/core/theme";
import { useAuth } from "@/features/auth/context/AuthContext";
import { dateCourte, nomAuteur, TEXTE_MAX, type CibleCommentaires } from "../models/Commentaire";
import { useFilCommentaires } from "../viewmodels/useFilCommentaires";

type Props = {
  cible: CibleCommentaires;
  /** Name of the task, shown in « Envois en attente » */
  libelleTache: string;
  /** false: read only (TECHNICO: the API lets him read, not write) */
  peutEcrire: boolean;
};

/** Comment thread of a task: the oldest first, the user's own on the right, a field to answer. */
export function FilCommentaires({ cible, libelleTache, peutEcrire }: Props) {
  const vm = useFilCommentaires(cible, libelleTache);
  const { user } = useAuth();
  const moiId = user ? Number(user.id) : null;

  return (
    <View style={styles.carte}>
      <View style={styles.entete}>
        <Text style={styles.titre}>Commentaires</Text>
        {!vm.chargement ? (
          <Pressable accessibilityRole="button" onPress={() => void vm.recharger()} hitSlop={8}>
            <Text style={styles.lien}>Actualiser</Text>
          </Pressable>
        ) : null}
      </View>

      {vm.chargement ? <ActivityIndicator color={colors.rubrique.chantier.fort} /> : null}

      {!vm.chargement && !vm.commentaires.length && !vm.enAttente.length ? (
        <Text style={styles.vide}>
          {peutEcrire ? "Aucun commentaire. Écrivez le premier." : "Aucun commentaire."}
        </Text>
      ) : null}

      {vm.commentaires.map((c) => {
        const moi = !!c.auteur && c.auteur.id === moiId;
        return (
          <View key={c.id} style={[styles.bulle, moi ? styles.bulleMoi : styles.bulleAutre]}>
            <Text style={styles.auteur}>
              {nomAuteur(c, moiId)} · {dateCourte(c.createdAt)}
            </Text>
            <Text style={styles.texte}>{c.texte}</Text>
          </View>
        );
      })}

      {vm.enAttente.map((t, i) => (
        <View key={`attente-${i}`} style={[styles.bulle, styles.bulleMoi, styles.bulleAttente]}>
          <Text style={styles.auteur}>Moi · en attente de réseau</Text>
          <Text style={styles.texte}>{t}</Text>
        </View>
      ))}

      {vm.erreur ? (
        <Text style={styles.erreur} accessibilityRole="alert">
          {vm.erreur}
        </Text>
      ) : null}

      {peutEcrire ? (
        <View style={styles.saisie}>
          <TextInput
            value={vm.texte}
            onChangeText={vm.setTexte}
            placeholder="Votre commentaire"
            placeholderTextColor={colors.text.muted}
            multiline
            maxLength={TEXTE_MAX}
            editable={!vm.envoi}
            accessibilityLabel="Nouveau commentaire"
            style={styles.champ}
          />
          <Pressable
            accessibilityRole="button"
            disabled={vm.envoi || !vm.texte.trim()}
            onPress={() => void vm.envoyer()}
            style={({ pressed }) => [
              styles.bouton,
              (vm.envoi || !vm.texte.trim()) && styles.attenue,
              pressed && styles.appuye,
            ]}
          >
            <Text style={styles.boutonTexte}>{vm.envoi ? "Envoi…" : "Envoyer"}</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.vide}>Lecture seule : seuls le chef et le bureau peuvent écrire.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 10,
    ...ombre,
  },
  entete: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  titre: { fontSize: taille.sousTitre, fontWeight: "700", color: colors.text.DEFAULT },
  lien: { fontSize: taille.petit, fontWeight: "700", color: colors.rubrique.chantier.fort },
  vide: { fontSize: taille.petit, color: colors.text.muted },
  bulle: { borderRadius: radius.md, padding: 12, gap: 4, maxWidth: "92%" },
  bulleAutre: { alignSelf: "flex-start", backgroundColor: colors.surface.muted },
  bulleMoi: { alignSelf: "flex-end", backgroundColor: colors.rubrique.chantier.doux },
  bulleAttente: { opacity: 0.7 },
  auteur: { fontSize: taille.petit, fontWeight: "700", color: colors.text.muted },
  texte: { fontSize: taille.corps, color: colors.text.DEFAULT },
  erreur: { fontSize: taille.petit, fontWeight: "600", color: colors.status.errorText },
  saisie: { gap: 8 },
  champ: {
    minHeight: hauteur.champ,
    maxHeight: 160,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: taille.corps,
    color: colors.text.DEFAULT,
    textAlignVertical: "top",
  },
  bouton: {
    minHeight: hauteur.bouton,
    borderRadius: radius.md,
    backgroundColor: colors.rubrique.chantier.fort,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonTexte: { color: colors.white, fontSize: taille.corps, fontWeight: "700" },
  attenue: { opacity: 0.5 },
  appuye: { opacity: 0.8 },
});
