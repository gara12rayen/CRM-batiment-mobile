import { useCallback, useEffect, useState } from "react";
import { taille } from "@/core/theme/taille";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "@/shared/ui/Text";
import { getErrorMessage } from "@/core/api/api-client";
import { colors, ombre, radius, spacing } from "@/core/theme";
import { getChantierSousTraitant } from "@/features/chantier-fiche/services/chantierFiche.service";
import type { TacheResume } from "@/features/chantier-fiche/models/ChantierFiche";
import { TACHE_STATUT, type TacheStatut } from "@/features/chantiers/models/Tache";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatDate } from "@/shared/utils/format";
import { FilCommentaires } from "../components/FilCommentaires";

/** Task of the sous-traitant (from his job site) and its comment thread. */
export function MaTacheView({ chantierId, tacheId }: { chantierId: number; tacheId: number }) {
  const [tache, setTache] = useState<TacheResume | null>(null);
  const [reference, setReference] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const c = await getChantierSousTraitant(chantierId);
      setReference(c.reference);
      // The API lets him comment only the tasks assigned to him
      const t = c.taches.find((x) => x.id === tacheId && x.affecteeAMoi) ?? null;
      setTache(t);
      if (!t) setErreur("Cette tâche ne vous est pas affectée.");
    } catch (e) {
      setErreur(getErrorMessage(e, "La tâche n’a pas pu être chargée."));
    } finally {
      setChargement(false);
    }
  }, [chantierId, tacheId]);

  useEffect(() => {
    void charger();
  }, [charger]);

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={colors.rubrique.chantier.fort} />
      </View>
    );
  }
  if (!tache) {
    return (
      <View style={styles.centre}>
        <ErrorMessage message={erreur ?? "Tâche introuvable."} />
      </View>
    );
  }

  const statut = TACHE_STATUT[tache.statut as TacheStatut];
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <View style={styles.carte}>
          <Text style={styles.muted}>{reference}</Text>
          <Text style={styles.titre}>{tache.libelle}</Text>
          <Text style={styles.texte}>
            {statut?.label ?? tache.statut} · avancement {tache.avancement} %
          </Text>
          {tache.dateDebut || tache.dateFin ? (
            <Text style={styles.muted}>
              {tache.dateDebut ? `Du ${formatDate(tache.dateDebut)}` : ""}
              {tache.dateFin ? ` au ${formatDate(tache.dateFin)}` : ""}
            </Text>
          ) : null}
          {tache.description ? <Text style={styles.texte}>{tache.description}</Text> : null}
        </View>
        <FilCommentaires
          cible={{ mode: "portail", tacheId: tache.id }}
          libelleTache={tache.libelle}
          peutEcrire
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: 12, paddingBottom: spacing["3xl"] },
  centre: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 6,
    ...ombre,
  },
  titre: { fontSize: taille.titre, fontWeight: "800", color: colors.text.DEFAULT },
  texte: { fontSize: taille.corps, color: colors.text.DEFAULT },
  muted: { fontSize: taille.petit, color: colors.text.muted },
});
