import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { libelleEtape } from "@/features/installations/models/Installation";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatDate, fullName } from "@/shared/utils/format";
import { FILTRES_MISSION, resumePlanning, type Mission } from "../models/Mission";
import { useMissionsViewModel } from "../viewmodels/useMissionsViewModel";

/** « Mes missions » of the installer: dates, deliveries and alerts at a glance. */
export function MissionsView() {
  const router = useRouter();
  const vm = useMissionsViewModel();

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.liste}
      data={vm.missions}
      keyExtractor={(m) => String(m.id)}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <View style={styles.puces} accessibilityRole="tablist">
            {FILTRES_MISSION.map((f) => {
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
        !vm.chargement && !vm.erreur ? <Text style={styles.vide}>Aucune mission ici.</Text> : null
      }
      renderItem={({ item }) => (
        <CarteMission
          mission={item}
          onPress={() =>
            router.push({ pathname: "/missions/[id]", params: { id: String(item.id) } })
          }
        />
      )}
    />
  );
}

function CarteMission({ mission: m, onPress }: { mission: Mission; onPress: () => void }) {
  const alerte = m.enRetard || m.alerteLivraison;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.carte,
        alerte && styles.carteAlerte,
        pressed && styles.appuye,
      ]}
    >
      <View style={styles.ligne}>
        <Text style={styles.titre}>{m.reference}</Text>
        <Text style={styles.etape}>{libelleEtape(m.etape)}</Text>
      </View>
      <Text style={styles.texte}>
        {fullName(m.chantier.client)} · {m.chantier.adresse}
      </Text>
      <Text style={styles.muted}>{resumePlanning(m, formatDate)}</Text>
      {m.enRetard ? <Text style={styles.alerte}>En retard</Text> : null}
      {m.alerteLivraison ? (
        <Text style={styles.alerte}>Livraison attendue après la pose</Text>
      ) : null}
      {m.pvAVerifier ? (
        <Text style={styles.muted}>PV envoyé, vérification du bureau en cours</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm },
  puces: { flexDirection: "row", gap: spacing.sm },
  puce: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: colors.surface.DEFAULT,
  },
  puceActive: { borderColor: colors.brand[700], backgroundColor: colors.brand[100] },
  puceTexte: { color: colors.text.muted, fontWeight: "600" },
  puceTexteActif: { color: colors.brand[700] },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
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
  ligne: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  titre: { fontWeight: "700", color: colors.text.DEFAULT },
  etape: { color: colors.brand[700], fontWeight: "600", fontSize: 13 },
  texte: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: 13 },
  alerte: { color: colors.status.error, fontWeight: "600", fontSize: 13 },
});
