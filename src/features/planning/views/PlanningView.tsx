import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { NavigationPeriode } from "@/shared/components/NavigationPeriode";
import { texteDuJour } from "@/shared/utils/dates";
import { fullName } from "@/shared/utils/format";
import { libelleJour, type TachePlanning } from "../models/Planning";
import { usePlanningViewModel } from "../viewmodels/usePlanningViewModel";

/** Week of the team: tasks of each day (tap = job site) and unavailable sous-traitants. */
export function PlanningView() {
  const router = useRouter();
  const vm = usePlanningViewModel();

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
    >
      <NavigationPeriode
        libelle={`Du ${texteDuJour(vm.du)} au ${texteDuJour(vm.au)}`}
        onPrecedent={vm.precedente}
        onSuivant={vm.suivante}
        onRevenir={vm.estSemaineCourante ? undefined : vm.cetteSemaine}
        texteRevenir="Revenir à cette semaine"
      />

      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
      {vm.chargement ? (
        <ActivityIndicator color={colors.rubrique.chantier.fort} style={styles.chargement} />
      ) : null}

      {!vm.chargement
        ? vm.jours.map((j) => (
            <View key={j.jour} style={[styles.jour, j.jour === vm.aujourdhui && styles.aujourdhui]}>
              <Text style={styles.jourTitre}>
                {libelleJour(j.jour)}
                {j.jour === vm.aujourdhui ? " · aujourd’hui" : ""}
              </Text>
              {!j.taches.length && !j.indisponibles.length ? (
                <Text style={styles.muted}>Rien de prévu.</Text>
              ) : null}
              {j.taches.map((t) => (
                <LigneTache
                  key={t.id}
                  tache={t}
                  onPress={() =>
                    router.push({
                      pathname: "/chantiers/[id]",
                      params: { id: String(t.chantier.id) },
                    })
                  }
                />
              ))}
              {j.indisponibles.map((i) => (
                <Text key={i.id} style={styles.indispo}>
                  Indisponible : {i.sousTraitant.nom}
                  {i.notes ? ` (${i.notes})` : ""}
                </Text>
              ))}
            </View>
          ))
        : null}
    </ScrollView>
  );
}

function LigneTache({ tache: t, onPress }: { tache: TachePlanning; onPress: () => void }) {
  const qui = t.intervenants.map((p) => fullName(p)).join(", ");
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tache, pressed && styles.appuye]}
    >
      <View style={styles.ligne}>
        <Text style={styles.tacheTitre}>{t.libelle}</Text>
        <Text style={styles.avancement}>{t.avancement} %</Text>
      </View>
      <Text style={styles.muted}>
        {t.chantier.reference} · {t.chantier.adresse}
      </Text>
      <Text style={styles.muted}>{qui || "Personne d’affecté"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  chargement: { marginTop: spacing.lg },
  jour: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  aujourdhui: { borderColor: colors.rubrique.chantier.fort, borderWidth: 2 },
  jourTitre: { fontWeight: "700", color: colors.text.DEFAULT, textTransform: "capitalize" },
  tache: {
    borderLeftWidth: 3,
    borderLeftColor: colors.brand[500],
    paddingLeft: spacing.sm,
    paddingVertical: 4,
    gap: 2,
  },
  appuye: { opacity: 0.7 },
  ligne: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  tacheTitre: { flex: 1, fontWeight: "600", color: colors.text.DEFAULT },
  avancement: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  indispo: { color: colors.ambre.texte, backgroundColor: colors.ambre.doux, borderRadius: 8, padding: spacing.sm },
});
