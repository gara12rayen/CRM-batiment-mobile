import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { EtatVide } from "@/shared/ui/EtatVide";
import { SqueletteListe } from "@/shared/ui/Squelette";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { useRouter } from "expo-router";

import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { useAuth } from "@/features/auth/context/AuthContext";
import { permissions } from "@/features/auth/utils/permissions";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { Input } from "@/shared/components/Input";
import { PlaceholderView } from "@/shared/components/PlaceholderView";
import { formatDate, formatEuros, fullName } from "@/shared/utils/format";
import { DEVIS_FILTRES, DEVIS_STATUT, type DevisListItem } from "../models/Devis";
import { useDevisListViewModel } from "../viewmodels/useDevisListViewModel";
import { CocheFiltre } from "@/shared/ui/CocheFiltre";
import { Apparition } from "@/shared/ui/Apparition";
import { LigneFeuille } from "@/shared/ui/Feuille";
import { IconeBouton } from "@/shared/ui/IconeBouton";

/** Quotes tab: list of the quotes saved in the database (same as the web « Devis » page). */
export function DevisView() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user || !permissions.canReadQuotes(user.role)) {
    return (
      <PlaceholderView title="Accès non autorisé" description="Vous n'avez pas accès aux devis." />
    );
  }

  return <DevisListe peutCreer={permissions.canManageQuotes(user.role)} />;
}

/** One quote as a row of the sheet: status bar and badge, client, reference and date, total. */
function DevisLigne({
  d,
  onPress,
  premier,
  dernier,
}: {
  d: DevisListItem;
  onPress: () => void;
  premier: boolean;
  dernier: boolean;
}) {
  const statut = DEVIS_STATUT[d.statut] ?? {
    label: d.statut,
    couleur: colors.text.muted,
    fond: colors.surface.muted,
  };
  return (
    <LigneFeuille
      premier={premier}
      dernier={dernier}
      statut={statut.couleur}
      titre={fullName(d.client) || "Client"}
      detail={`${d.reference} · ${formatDate(d.dateEnvoi ?? d.dateCreation)}${
        d.versionCourante > 1 ? ` · v${d.versionCourante}` : ""
      }`}
      valeur={d.totalTTC !== undefined ? formatEuros(d.totalTTC) : null}
      sousValeur={statut.label}
      onPress={onPress}
      accessibilityLabel={`Devis ${d.reference}, ${fullName(d.client) || "client"}, ${statut.label}`}
    />
  );
}

function DevisListe({ peutCreer }: { peutCreer: boolean }) {
  const router = useRouter();
  const vm = useDevisListViewModel();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Input
          value={vm.search}
          onChangeText={vm.setSearch}
          placeholder="Rechercher (référence, client)…"
          accessibilityLabel="Rechercher un devis"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtres}
        >
          {DEVIS_FILTRES.map((f) => {
            const actif = vm.filtre === f.value;
            return (
              <Pressable
                key={f.value}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                onPress={() => vm.setFiltre(f.value)}
                style={[styles.chip, actif && styles.chipActif]}
              >
                <CocheFiltre actif={!!actif} texteStyle={styles.chipTexteActif} />
                <Text style={[styles.chipTexte, actif && styles.chipTexteActif]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.boutons}>
          {peutCreer ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/devis/create")}
              style={[styles.nouveau, styles.flex]}
            >
              <IconeBouton libelle="Nouveau devis" texteStyle={styles.nouveauTexte} />
              <Text style={styles.nouveauTexte}>Nouveau devis</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/catalogue")}
            style={[styles.catalogue, !peutCreer && styles.flex]}
          >
            <Text style={styles.catalogueTexte}>Catalogue</Text>
          </Pressable>
        </View>
      </View>

      {vm.loading ? (
        <View style={styles.liste}>
          <SqueletteListe />
        </View>
      ) : vm.error && !vm.devis.length ? (
        <View style={styles.centered}>
          <ErrorMessage message={vm.error} />
          <Pressable accessibilityRole="button" onPress={vm.retry}>
            <Text style={styles.link}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={vm.devis}
          keyExtractor={(d) => String(d.id)}
          renderItem={({ item, index }) => (
            <Apparition index={index}>
              <DevisLigne
                d={item}
                premier={index === 0}
                dernier={index === vm.devis.length - 1}
                onPress={() => router.push(`/devis/${item.id}`)}
              />
            </Apparition>
          )}
          contentContainerStyle={styles.liste}
          refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} />}
          onEndReached={vm.chargerPlus}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EtatVide
              icone="document-text"
              titre="Aucun devis ici"
              texte="Changez de filtre ou de recherche, ou créez un devis pour un client."
              action={
                peutCreer
                  ? { libelle: "Nouveau devis", onPress: () => router.push("/devis/create") }
                  : undefined
              }
            />
          }
          ListFooterComponent={
            vm.loadingMore ? (
              <ActivityIndicator color={colors.brand[700]} style={styles.loader} />
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.DEFAULT },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: 4,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  filtres: { gap: spacing.sm, paddingVertical: 2 },
  chip: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipActif: { backgroundColor: colors.brand[700], borderColor: colors.brand[700] },
  chipTexte: { fontSize: taille.petit, fontWeight: "600", color: colors.text.DEFAULT },
  chipTexteActif: { color: colors.white },
  nouveau: {
    flexDirection: "row",
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.brand[700],
    alignItems: "center",
    justifyContent: "center",
  },
  nouveauTexte: { color: colors.white, fontWeight: "700", fontSize: taille.corps },
  boutons: { flexDirection: "row", gap: spacing.sm },
  flex: { flex: 1 },
  catalogue: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.brand[500],
    backgroundColor: colors.surface.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  catalogueTexte: { color: colors.brand[700], fontWeight: "700", fontSize: taille.corps },
  liste: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing["3xl"],
  },
  loader: { marginVertical: spacing.xl },
  centered: { alignItems: "center", gap: spacing.md, padding: spacing.lg },
  link: { color: colors.brand[700], fontWeight: "700" },
  vide: { textAlign: "center", color: colors.text.muted, marginTop: spacing.xl },
});
