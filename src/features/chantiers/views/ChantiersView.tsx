import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useChantiers } from "../viewmodels/useChantiers";

export function ChantiersView() {
  const { chantiers, loading, error, refresh } = useChantiers();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text>Chargement des chantiers...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mes chantiers</Text>

      <Text style={styles.subtitle}>
        Consultez vos chantiers et suivez leur avancement.
      </Text>

      {error ? (
        <View>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={refresh}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : null}

      {chantiers.length === 0 && !error ? (
        <Text style={styles.empty}>Aucun chantier disponible.</Text>
      ) : (
        chantiers.map((chantier) => (
          <View key={chantier.id} style={styles.card}>
            <Text style={styles.reference}>{chantier.reference}</Text>

            <Text style={styles.client}>
              {chantier.client?.nom ?? "Client non renseigné"}
            </Text>

            <Text style={styles.info}>
              Adresse : {chantier.adresse}
            </Text>

            <Text style={styles.info}>
              Statut : {chantier.statut}
            </Text>

            <Text style={styles.info}>
              Avancement : {chantier.avancement} %
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, Math.max(0, chantier.avancement))}%` },
                ]}
              />
            </View>

            <Text style={styles.info}>
              Mes tâches : {chantier.mesTaches}
            </Text>

            <Pressable
              style={styles.detailsButton}
              onPress={() =>
                router.push({
                  pathname: "/chantiers/[id]",
                  params: { id: String(chantier.id) },
                })
              }
            >
              <Text style={styles.buttonText}>Voir détails</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f4f7fa",
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  reference: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#0284c7",
    marginBottom: 8,
  },
  client: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
  },
  info: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 8,
  },
  progressBackground: {
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressFill: {
    height: 8,
    backgroundColor: "#0284c7",
    borderRadius: 8,
  },
  detailsButton: {
    backgroundColor: "#0284c7",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: "#0284c7",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 30,
  },
  error: {
    color: "#dc2626",
    marginBottom: 10,
  },
});
