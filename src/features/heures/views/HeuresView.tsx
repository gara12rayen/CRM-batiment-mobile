import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { NavigationPeriode } from "@/shared/components/NavigationPeriode";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { confirmer } from "@/shared/utils/dialogues";
import { formatDate } from "@/shared/utils/format";
import { libelleMois, POINTAGE_STATUT, texteHeures } from "../models/Pointage";
import { useHeuresViewModel } from "../viewmodels/useHeuresViewModel";
import { CocheFiltre } from "@/shared/ui/CocheFiltre";

/** « Heures » of the sous-traitant: enter a day, follow the month (validated, waiting, refused). */
export function HeuresView() {
  const vm = useHeuresViewModel();
  const t = vm.totaux;

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />
        }
      >
        <View style={styles.carte}>
          <Text style={styles.section}>Pointer des heures</Text>
          {vm.chantiers === null ? (
            <ActivityIndicator color={colors.rubrique.chantier.fort} />
          ) : null}
          {vm.erreurChantiers ? <ErrorMessage message={vm.erreurChantiers} /> : null}
          {vm.chantiers?.length === 0 && !vm.erreurChantiers ? (
            <Text style={styles.muted}>Aucun chantier ouvert à votre compte.</Text>
          ) : null}
          <View style={styles.puces}>
            {vm.chantiers?.map((c) => {
              const actif = c.id === vm.chantierId;
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  onPress={() => vm.setChantierId(c.id)}
                  style={[styles.puce, actif && styles.puceActive]}
                >
                  <CocheFiltre actif={!!actif} texteStyle={styles.puceTexteActif} />
                  <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>
                    {c.reference}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {vm.erreurs.chantier ? <Text style={styles.erreur}>{vm.erreurs.chantier}</Text> : null}
          <View style={styles.rangee}>
            <View style={styles.flex}>
              <Text style={styles.label}>Jour (JJ/MM/AAAA)</Text>
              <TextInput
                value={vm.jourTexte}
                onChangeText={vm.setJourTexte}
                keyboardType="numbers-and-punctuation"
                style={[styles.input, vm.erreurs.jour && styles.inputErreur]}
                accessibilityLabel="Jour travaillé"
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Heures</Text>
              <TextInput
                value={vm.heuresTexte}
                onChangeText={vm.setHeuresTexte}
                keyboardType="decimal-pad"
                placeholder="7,5"
                placeholderTextColor={colors.text.muted}
                style={[styles.input, vm.erreurs.heures && styles.inputErreur]}
                accessibilityLabel="Nombre d’heures"
              />
            </View>
          </View>
          {vm.erreurs.jour ? <Text style={styles.erreur}>{vm.erreurs.jour}</Text> : null}
          {vm.erreurs.heures ? <Text style={styles.erreur}>{vm.erreurs.heures}</Text> : null}
          <TextInput
            value={vm.commentaire}
            onChangeText={vm.setCommentaire}
            maxLength={500}
            placeholder="Commentaire (facultatif)"
            placeholderTextColor={colors.text.muted}
            style={styles.input}
            accessibilityLabel="Commentaire"
          />
          <Pressable
            accessibilityRole="button"
            disabled={vm.enCours !== null}
            onPress={() => void vm.ajouter()}
            style={[styles.bouton, vm.enCours !== null && styles.attenue]}
          >
            <Text style={styles.boutonTexte}>
              {vm.enCours === "ajouter" ? "Envoi…" : "Enregistrer"}
            </Text>
          </Pressable>
        </View>

        <RetourMessage retour={vm.retour} />

        <NavigationPeriode
          libelle={libelleMois(vm.mois)}
          onPrecedent={vm.moisPrecedent}
          onSuivant={vm.moisSuivant}
          suivantDesactive={vm.estMoisCourant}
        />

        {t ? (
          <View style={styles.totaux}>
            <Total label="Validées" valeur={t.valide} statut="VALIDE" />
            <Total label="En attente" valeur={t.soumis} statut="SOUMIS" />
            <Total label="Refusées" valeur={t.refuse} statut="REFUSE" />
          </View>
        ) : null}

        {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
        {vm.chargement ? <ActivityIndicator color={colors.rubrique.chantier.fort} /> : null}
        {!vm.chargement && !vm.erreur && !vm.pointages.length ? (
          <Text style={styles.vide}>Aucune heure ce mois-ci.</Text>
        ) : null}

        {vm.pointages.map((p) => {
          const s = POINTAGE_STATUT[p.statut];
          return (
            <View key={p.id} style={styles.carte}>
              <View style={styles.ligne}>
                <Text style={styles.titre}>
                  {formatDate(p.date)} · {texteHeures(p.heures)}
                </Text>
                <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
                  {s.label}
                </Text>
              </View>
              <Text style={styles.muted}>
                {p.chantier.reference}
                {p.tache ? ` · ${p.tache.libelle}` : ""}
              </Text>
              {p.commentaire ? <Text style={styles.texte}>{p.commentaire}</Text> : null}
              {p.motifRefus ? (
                <Text style={styles.erreur}>Motif du refus : {p.motifRefus}</Text>
              ) : null}
              {p.statut !== "VALIDE" ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={vm.enCours !== null}
                  onPress={() =>
                    confirmer({
                      titre: "Supprimer ces heures ?",
                      message: `${texteHeures(p.heures)} le ${formatDate(p.date)} sur ${p.chantier.reference}.`,
                      libelle: "Supprimer",
                      danger: true,
                      onConfirmer: () => void vm.supprimer(p.id),
                    })
                  }
                >
                  <Text style={styles.supprimer}>Supprimer</Text>
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Total({
  label,
  valeur,
  statut,
}: {
  label: string;
  valeur: number;
  statut: keyof typeof POINTAGE_STATUT;
}) {
  const s = POINTAGE_STATUT[statut];
  return (
    <View style={[styles.total, { backgroundColor: s.fond }]}>
      <Text style={[styles.totalValeur, { color: s.couleur }]}>{texteHeures(valeur)}</Text>
      <Text style={[styles.totalLabel, { color: s.couleur }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  section: { fontWeight: "700", color: colors.text.DEFAULT, fontSize: taille.corps },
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
    paddingVertical: 8,
  },
  puceActive: {
    borderColor: colors.rubrique.chantier.fort,
    backgroundColor: colors.rubrique.chantier.fort,
  },
  puceTexte: { color: colors.text.DEFAULT, fontWeight: "600" },
  puceTexteActif: { color: colors.white },
  rangee: { flexDirection: "row", gap: spacing.sm },
  flex: { flex: 1, gap: 4 },
  label: { color: colors.text.muted, fontSize: taille.legende },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
    backgroundColor: colors.background.DEFAULT,
  },
  inputErreur: { borderColor: colors.status.error },
  erreur: { color: colors.status.error, fontSize: taille.petit },
  bouton: {
    backgroundColor: colors.rubrique.chantier.fort,
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  attenue: { opacity: 0.4 },
  totaux: { flexDirection: "row", gap: spacing.sm },
  total: { flex: 1, borderRadius: 12, padding: spacing.sm, alignItems: "center" },
  totalValeur: { fontWeight: "700", fontSize: taille.corps },
  totalLabel: { fontSize: taille.legende },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.lg },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontWeight: "700", color: colors.text.DEFAULT },
  texte: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  supprimer: { color: colors.status.error, fontWeight: "600", marginTop: 4 },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
});
