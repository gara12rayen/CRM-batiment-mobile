import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { ChantierAValider } from "../components/ChantierAValider";
import { HeuresAValider } from "../components/HeuresAValider";
import { ONGLETS_VALIDATION, useValidationViewModel } from "../viewmodels/useValidationViewModel";

/** « Validation » of the chef: hours of the sous-traitants, their photos and their reports. */
export function ValidationChefView() {
  const vm = useValidationViewModel();
  const parChantier = vm.onglet !== "heures";

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.onglets} accessibilityRole="tablist">
        {ONGLETS_VALIDATION.map((o) => {
          const actif = o.cle === vm.onglet;
          return (
            <Pressable
              key={o.cle}
              accessibilityRole="tab"
              accessibilityState={{ selected: actif }}
              onPress={() => vm.setOnglet(o.cle)}
              style={[styles.onglet, actif && styles.ongletActif]}
            >
              <Text style={[styles.ongletTexte, actif && styles.ongletTexteActif]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {parChantier ? (
        <>
          {vm.chargementChantiers ? <ActivityIndicator color={colors.brand[700]} /> : null}
          {vm.erreurChantiers ? <ErrorMessage message={vm.erreurChantiers} /> : null}
          {!vm.chargementChantiers && !vm.chantiers.length && !vm.erreurChantiers ? (
            <Text style={styles.muted}>Aucun chantier en cours.</Text>
          ) : null}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.puces}
          >
            {vm.chantiers.map((c) => {
              const actif = c.id === vm.chantierId;
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  onPress={() => vm.setChantierId(c.id)}
                  style={[styles.puce, actif && styles.puceActive]}
                >
                  <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>
                    {c.reference}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      ) : null}

      {vm.onglet === "heures" ? <HeuresAValider /> : null}
      {parChantier && vm.chantierId !== null ? (
        // a new job site or tab = a fresh list (no selection kept from another site)
        <ChantierAValider
          key={`${vm.onglet}-${vm.chantierId}`}
          chantierId={vm.chantierId}
          quoi={vm.onglet === "photos" ? "photos" : "rapports"}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  onglets: {
    flexDirection: "row",
    backgroundColor: colors.surface.muted,
    borderRadius: 12,
    padding: 3,
  },
  onglet: { flex: 1, paddingVertical: spacing.sm, borderRadius: 8, alignItems: "center" },
  ongletActif: { backgroundColor: colors.surface.DEFAULT },
  ongletTexte: { color: colors.text.muted, fontWeight: "600" },
  ongletTexteActif: { color: colors.brand[700] },
  muted: { color: colors.text.muted, fontSize: 13 },
  puces: { gap: spacing.sm, paddingVertical: 2 },
  puce: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.surface.DEFAULT,
  },
  puceActive: { borderColor: colors.brand[700], backgroundColor: colors.brand[700] },
  puceTexte: { color: colors.text.DEFAULT, fontWeight: "600" },
  puceTexteActif: { color: colors.white },
});
