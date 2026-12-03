import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import type { Indicateur } from "../models/DashboardAdmin";
import { useIndicateurViewModel } from "../viewmodels/useIndicateurViewModel";

const NOTES: Partial<Record<Indicateur, string>> = {
  ca: "Devis signés ce mois-ci (parmi les 100 derniers devis signés).",
  chantiers: "Les 5 chantiers les plus en retard. Liste complète : onglet Chantiers.",
};

/** Lines behind an indicator; a tap opens the quote or the job site when there is one. */
export function IndicateurDetailView({ indicateur }: { indicateur: Indicateur }) {
  const router = useRouter();
  const vm = useIndicateurViewModel(indicateur);

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.liste}
      data={vm.lignes}
      keyExtractor={(l) => l.id}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          {NOTES[indicateur] ? <Text style={styles.note}>{NOTES[indicateur]}</Text> : null}
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          {vm.chargement ? (
            <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreur ? <Text style={styles.vide}>Aucun élément.</Text> : null
      }
      renderItem={({ item: l }) => {
        const contenu = (
          <>
            <View style={styles.texte}>
              <Text style={styles.titre}>{l.titre}</Text>
              <Text style={styles.sous}>{l.sousTitre}</Text>
            </View>
            {l.valeur ? <Text style={styles.valeur}>{l.valeur}</Text> : null}
          </>
        );
        const cible = l.cible;
        if (!cible) return <View style={[styles.carte, l.alerte && styles.alerte]}>{contenu}</View>;
        return (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: cible.pathname, params: { id: String(cible.id) } })
            }
            style={({ pressed }) => [
              styles.carte,
              l.alerte && styles.alerte,
              pressed && styles.appuye,
            ]}
          >
            {contenu}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm },
  note: { color: colors.text.muted, fontSize: taille.petit },
  chargement: { marginTop: spacing.lg },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
  carte: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
  },
  alerte: { borderLeftWidth: 4, borderLeftColor: colors.status.error },
  appuye: { opacity: 0.75 },
  texte: { flex: 1, gap: 2 },
  titre: { fontWeight: "600", color: colors.text.DEFAULT },
  sous: { color: colors.text.muted, fontSize: taille.petit },
  valeur: { fontWeight: "700", color: colors.text.DEFAULT },
});
