import { useEffect } from "react";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { NotificationItem } from "../components/NotificationItem";
import { EtatPushCarte } from "../components/EtatPushCarte";
import { useNotificationsViewModel } from "../viewmodels/useNotificationsViewModel";

export function NotificationsView() {
  const vm = useNotificationsViewModel();

  // The success / info line disappears by itself
  useEffect(() => {
    if (!vm.info) return;
    const t = setTimeout(vm.effacerInfo, 4000);
    return () => clearTimeout(t);
  }, [vm.info, vm.effacerInfo]);

  const sections = [
    { cle: "non-lues", titre: `Non lues (${vm.nonLues.length})`, data: vm.nonLues },
    { cle: "lues", titre: "Lues", data: vm.lues },
  ].filter((s) => s.data.length > 0);

  const barre = vm.modeSelection ? (
    <View style={styles.barre}>
      <Text style={styles.barreTexte}>
        {vm.selection.size} sélectionnée{vm.selection.size > 1 ? "s" : ""}
      </Text>
      <View style={styles.barreActions}>
        <BoutonTexte label="Tout" onPress={vm.toutSelectionner} />
        <BoutonTexte label="Annuler" onPress={vm.annulerSelection} />
        <BoutonPlein
          label="Marquer comme lu"
          disabled={vm.action}
          onPress={() => void vm.lireSelection()}
        />
      </View>
    </View>
  ) : vm.nonLues.length > 0 ? (
    <View style={styles.barre}>
      <Text style={styles.astuce}>Appui long pour sélectionner</Text>
      <BoutonPlein
        label="Tout marquer comme lu"
        disabled={vm.action}
        onPress={() => void vm.toutLire()}
      />
    </View>
  ) : null;

  return (
    <SectionList
      style={styles.page}
      contentContainerStyle={styles.liste}
      sections={sections}
      keyExtractor={(n) => String(n.id)}
      stickySectionHeadersEnabled={false}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      onEndReachedThreshold={0.4}
      onEndReached={() => void vm.chargerSuite()}
      ListHeaderComponent={
        <View style={styles.entete}>
          <EtatPushCarte />
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          {vm.info ? (
            <Text accessibilityRole="alert" style={styles.info}>
              {vm.info}
            </Text>
          ) : null}
          {barre}
          {vm.chargement ? (
            <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreur ? (
          <View style={styles.vide}>
            <Text style={styles.videTitre}>Aucune notification</Text>
            <Text style={styles.videTexte}>
              Vous serez prévenu ici des devis, chantiers et SAV qui vous concernent.
            </Text>
          </View>
        ) : null
      }
      ListFooterComponent={vm.suite ? <ActivityIndicator color={colors.brand[700]} /> : null}
      renderSectionHeader={({ section }) => <Text style={styles.section}>{section.titre}</Text>}
      renderItem={({ item }) => (
        <NotificationItem
          notification={item}
          selectionnee={vm.selection.has(item.id)}
          modeSelection={vm.modeSelection}
          onPress={() => vm.toucher(item)}
          onLongPress={() => vm.appuiLong(item)}
          onMarquerLue={() => void vm.lireUne(item)}
        />
      )}
    />
  );
}

function BoutonTexte({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress} style={styles.boutonTexte}>
      <Text style={styles.boutonTexteLabel}>{label}</Text>
    </Pressable>
  );
}

function BoutonPlein({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.boutonPlein, (pressed || disabled) && styles.attenue]}
    >
      <Text style={styles.boutonPleinLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm, marginBottom: spacing.xs },
  chargement: { marginVertical: spacing.lg },
  info: {
    color: colors.status.success,
    backgroundColor: colors.status.successSoft,
    borderRadius: 8,
    padding: spacing.sm,
    fontWeight: "600",
  },
  barre: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  barreTexte: { color: colors.text.DEFAULT, fontWeight: "700" },
  barreActions: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  astuce: { color: colors.text.muted, fontSize: taille.legende },
  section: {
    color: colors.text.muted,
    fontSize: taille.petit,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  vide: { alignItems: "center", paddingVertical: spacing["2xl"], gap: spacing.xs },
  videTitre: { color: colors.text.DEFAULT, fontWeight: "700", fontSize: taille.corps },
  videTexte: { color: colors.text.muted, textAlign: "center" },
  boutonTexte: { paddingVertical: 6 },
  boutonTexteLabel: { color: colors.brand[700], fontWeight: "600" },
  boutonPlein: {
    backgroundColor: colors.brand[700],
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  boutonPleinLabel: { color: colors.white, fontWeight: "700", fontSize: taille.petit },
  attenue: { opacity: 0.6 },
});
