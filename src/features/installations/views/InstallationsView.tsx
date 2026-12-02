import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatDate, fullName } from "@/shared/utils/format";
import { ETAPES, libelleEtape } from "../models/Installation";
import {
  useInstallationsViewModel,
  type FiltreInstallations,
} from "../viewmodels/useInstallationsViewModel";

/** Delegated installations by step; late ones and delivery alerts are highlighted (API order). */
export function InstallationsView() {
  const router = useRouter();
  const vm = useInstallationsViewModel();
  const c = vm.compteurs;

  const puces: {
    cle: string;
    label: string;
    filtre: FiltreInstallations;
    nombre?: number;
    alerte?: boolean;
  }[] = [
    { cle: "toutes", label: "Toutes", filtre: { type: "toutes" } },
    {
      cle: "retard",
      label: "En retard",
      filtre: { type: "retard" },
      nombre: c?.enRetard,
      alerte: true,
    },
    ...ETAPES.map((e) => ({
      cle: e.cle,
      label: e.label,
      filtre: { type: "etape", etape: e.cle } as FiltreInstallations,
      nombre: c?.parEtape[e.cle],
    })),
  ];
  const actif = vm.estActif;

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.liste}
      data={vm.items}
      keyExtractor={(i) => String(i.id)}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          {c && (c.alerteLivraison > 0 || c.pvAVerifier > 0 || c.signalementsOuverts > 0) ? (
            <View style={styles.alertes}>
              {c.alerteLivraison > 0 ? (
                <Text style={styles.alerteTexte}>
                  ⚠ {c.alerteLivraison} livraison(s) retardent une pose
                </Text>
              ) : null}
              {c.pvAVerifier > 0 ? (
                <Text style={styles.alerteTexte}>📄 {c.pvAVerifier} PV à vérifier</Text>
              ) : null}
              {c.signalementsOuverts > 0 ? (
                <Text style={styles.alerteTexte}>
                  ❗ {c.signalementsOuverts} signalement(s) ouvert(s)
                </Text>
              ) : null}
            </View>
          ) : null}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.puces}
          >
            {puces.map((p) => (
              <Pressable
                key={p.cle}
                accessibilityRole="button"
                accessibilityState={{ selected: actif(p.filtre) }}
                onPress={() => vm.choisirFiltre(p.filtre)}
                style={[styles.puce, actif(p.filtre) && styles.puceActive]}
              >
                <Text style={[styles.puceTexte, actif(p.filtre) && styles.puceTexteActif]}>
                  {p.label}
                  {p.nombre ? ` (${p.nombre})` : ""}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          {vm.chargement ? (
            <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreur ? <Text style={styles.vide}>Aucune installation.</Text> : null
      }
      renderItem={({ item: i }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: "/installations/[id]", params: { id: String(i.id) } })
          }
          style={({ pressed }) => [
            styles.carte,
            (i.enRetard || i.alerteLivraison) && styles.carteAlerte,
            pressed && styles.appuye,
          ]}
        >
          <View style={styles.ligne}>
            <Text style={styles.titre} numberOfLines={1}>
              {i.reference} · {fullName(i.chantier.client)}
            </Text>
            <Text style={styles.etape}>{libelleEtape(i.etape)}</Text>
          </View>
          <Text style={styles.muted} numberOfLines={1}>
            {i.chantier.reference} · {i.chantier.adresse}
          </Text>
          <Text style={styles.muted}>
            {i.sousTraitant ? `Installateur : ${i.sousTraitant.nom}` : "Aucun installateur"}
            {i.dateConfirmee
              ? ` · pose le ${formatDate(i.dateConfirmee)}`
              : i.dateSouhaitee
                ? ` · souhaitée le ${formatDate(i.dateSouhaitee)}`
                : ""}
          </Text>
          {i.enRetard ? <Text style={styles.drapeau}>En retard</Text> : null}
          {i.alerteLivraison ? (
            <Text style={styles.drapeau}>Une livraison retarde la pose</Text>
          ) : null}
          {i.pvAVerifier ? <Text style={styles.drapeauInfo}>PV à vérifier</Text> : null}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm, marginBottom: spacing.xs },
  alertes: { backgroundColor: "#FEF3C7", borderRadius: 12, padding: spacing.md, gap: 4 },
  alerteTexte: { color: "#92400E", fontWeight: "600" },
  puces: { gap: spacing.sm, paddingVertical: 2 },
  puce: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.surface.DEFAULT,
  },
  puceActive: { backgroundColor: colors.brand[700], borderColor: colors.brand[700] },
  puceTexte: { color: colors.text.DEFAULT, fontWeight: "600", fontSize: 13 },
  puceTexteActif: { color: colors.white },
  chargement: { marginTop: spacing.lg },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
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
  etape: { color: colors.brand[700], fontWeight: "700", fontSize: 12 },
  muted: { color: colors.text.muted, fontSize: 12 },
  drapeau: { color: colors.status.error, fontWeight: "700", fontSize: 12 },
  drapeauInfo: { color: colors.status.info, fontWeight: "700", fontSize: 12 },
});
