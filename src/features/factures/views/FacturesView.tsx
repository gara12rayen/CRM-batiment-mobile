import { useRouter } from "expo-router";
import { EtatVide } from "@/shared/ui/EtatVide";
import { SqueletteListe } from "@/shared/ui/Squelette";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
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
import { CocheFiltre } from "@/shared/ui/CocheFiltre";
import { Apparition } from "@/shared/ui/Apparition";
import { LigneFeuille } from "@/shared/ui/Feuille";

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
                  <CocheFiltre actif={!!actif} texteStyle={styles.puceTexteActif} />
                  <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          {vm.chargement && !vm.factures.length ? <SqueletteListe /> : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreur ? (
          <EtatVide
            icone="receipt"
            titre="Aucune facture ici"
            texte="Les factures se créent sur la version web. Changez de filtre pour voir les autres."
          />
        ) : null
      }
      ListFooterComponent={
        vm.total > PAR_PAGE ? (
          <Text style={styles.vide}>
            {PAR_PAGE} factures sur {vm.total} : affinez la recherche.
          </Text>
        ) : null
      }
      renderItem={({ item, index }) => (
        <Apparition index={index}>
          <LigneFacture
            facture={item}
            premier={index === 0}
            dernier={index === vm.factures.length - 1}
            onPress={() =>
              router.push({ pathname: "/factures/[id]", params: { id: String(item.id) } })
            }
          />
        </Apparition>
      )}
    />
  );
}

/** One invoice as a row of the sheet: red bar and « échue depuis » when late. */
function LigneFacture({
  facture: f,
  onPress,
  premier,
  dernier,
}: {
  facture: FactureListe;
  onPress: () => void;
  premier: boolean;
  dernier: boolean;
}) {
  const s = FACTURE_STATUT[f.statut];
  const retard = joursDeRetard(f.dateEcheance);
  const enRetard = estEnRetard(f, retard);
  return (
    <LigneFeuille
      premier={premier}
      dernier={dernier}
      statut={enRetard ? colors.status.error : s.couleur}
      titre={f.devis ? fullName(f.devis.client) || titreFacture(f) : titreFacture(f)}
      detail={`${titreFacture(f)} · ${
        enRetard
          ? `échue depuis ${retard} j`
          : f.dateEcheance
            ? `échéance ${formatDate(f.dateEcheance)}`
            : `du ${formatDate(f.date)}`
      }`}
      valeur={formatEuros(f.montantTTC)}
      sousValeur={s.label}
      couleurValeur={enRetard ? colors.status.errorText : undefined}
      onPress={onPress}
      accessibilityLabel={`${titreFacture(f)}, ${formatEuros(f.montantTTC)}, ${s.label}${enRetard ? ", en retard" : ""}`}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { paddingHorizontal: spacing.md, paddingTop: 4, paddingBottom: spacing["3xl"] },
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
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.surface.DEFAULT,
  },
  puceActive: {
    borderColor: colors.rubrique.suivi.fort,
    backgroundColor: colors.rubrique.suivi.doux,
  },
  puceTexte: { color: colors.text.muted, fontWeight: "600" },
  puceTexteActif: { color: colors.rubrique.suivi.fort },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.lg },
});
