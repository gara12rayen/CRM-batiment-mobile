import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { joursDeRetard } from "@/features/admin-dashboard/models/DashboardAdmin";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatDate, formatEuros, fullName } from "@/shared/utils/format";
import {
  estEnRetard,
  FACTURE_STATUT,
  FILTRES_FACTURES,
  titreFacture,
  type FactureListe,
} from "../models/Facture";
import { PAR_PAGE } from "../services/factures.service";
import { useFacturesViewModel } from "../viewmodels/useFacturesViewModel";

/** Invoices (read only): to cash first; a tap opens the detail and the PDF. */
export function FacturesView() {
  const router = useRouter();
  const vm = useFacturesViewModel();

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.liste}
      data={vm.factures}
      keyExtractor={(f) => String(f.id)}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <TextInput
            value={vm.saisie}
            onChangeText={vm.setSaisie}
            placeholder="Numéro, devis ou client"
            placeholderTextColor={colors.text.muted}
            style={styles.input}
            accessibilityLabel="Rechercher une facture"
          />
          <View style={styles.puces} accessibilityRole="tablist">
            {FILTRES_FACTURES.map((f) => {
              const actif = f.cle === vm.filtre;
              return (
                <Pressable
                  key={f.cle}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: actif }}
                  onPress={() => vm.choisirFiltre(f.cle)}
                  style={[styles.puce, actif && styles.puceActive]}
                >
                  <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          {vm.chargement ? <ActivityIndicator color={colors.brand[700]} /> : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreur ? <Text style={styles.vide}>Aucune facture.</Text> : null
      }
      ListFooterComponent={
        vm.total > PAR_PAGE ? (
          <Text style={styles.vide}>
            {PAR_PAGE} factures sur {vm.total} : affinez la recherche.
          </Text>
        ) : null
      }
      renderItem={({ item }) => (
        <CarteFacture
          facture={item}
          onPress={() =>
            router.push({ pathname: "/factures/[id]", params: { id: String(item.id) } })
          }
        />
      )}
    />
  );
}

function CarteFacture({ facture: f, onPress }: { facture: FactureListe; onPress: () => void }) {
  const s = FACTURE_STATUT[f.statut];
  const retard = joursDeRetard(f.dateEcheance);
  const enRetard = estEnRetard(f, retard);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.carte,
        enRetard && styles.carteAlerte,
        pressed && styles.appuye,
      ]}
    >
      <View style={styles.ligne}>
        <Text style={styles.titre}>{titreFacture(f)}</Text>
        <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>{s.label}</Text>
      </View>
      <Text style={styles.texte}>{f.devis ? fullName(f.devis.client) : "—"}</Text>
      <View style={styles.ligne}>
        <Text style={styles.muted}>
          {enRetard
            ? `Échue depuis ${retard} j`
            : f.dateEcheance
              ? `Échéance le ${formatDate(f.dateEcheance)}`
              : `Du ${formatDate(f.date)}`}
        </Text>
        <Text style={styles.montant}>{formatEuros(f.montantTTC)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
  },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  puce: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.surface.DEFAULT,
  },
  puceActive: { borderColor: colors.brand[700], backgroundColor: colors.brand[100] },
  puceTexte: { color: colors.text.muted, fontWeight: "600" },
  puceTexteActif: { color: colors.brand[700] },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.lg },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: 4,
  },
  carteAlerte: { borderLeftWidth: 4, borderLeftColor: colors.status.error },
  appuye: { opacity: 0.75 },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontWeight: "700", color: colors.text.DEFAULT },
  texte: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: 13 },
  montant: { fontWeight: "700", color: colors.text.DEFAULT },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
});
