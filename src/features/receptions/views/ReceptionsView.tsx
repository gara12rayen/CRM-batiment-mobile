
import { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { useReceptions } from "../viewmodels/useReceptions";

const STATUTS_RECEVABLES = ["ENVOYEE", "EXPEDIEE", "PARTIELLE"];

export function ReceptionsView() {
  const {
    commandes,
    loading,
    error,
    loadCommandes,
  } = useReceptions();

  useEffect(() => {
    void loadCommandes();
  }, [loadCommandes]);

  const commandesRecevables = commandes.filter((commande) =>
    STATUTS_RECEVABLES.includes(commande.statutLivraison),
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Réceptions</Text>
        <Text style={styles.subtitle}>
          Suivi des commandes et confirmation des livraisons
        </Text>
      </View>

      {loading && commandes.length === 0 ? (
        <ActivityIndicator size="large" color="#0284c7" />
      ) : error ? (
        <View style={styles.messageCard}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => void loadCommandes()}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : commandesRecevables.length === 0 ? (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>
            Aucune commande à réceptionner
          </Text>

          <Text style={styles.emptyText}>
            Les commandes envoyées ou expédiées apparaîtront ici.
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => void loadCommandes()}
          >
            <Text style={styles.retryText}>Actualiser</Text>
          </Pressable>
        </View>
      ) : (
        commandesRecevables.map((commande) => (
          <Pressable
            key={commande.id}
            style={styles.card}
            onPress={() =>
              router.push(`/receptions/${commande.id}` as any)
            }
          >
            <View style={styles.cardHeader}>
              <Text style={styles.reference}>
                {commande.reference}
              </Text>

              <Text style={styles.status}>
                {commande.statutLivraison}
              </Text>
            </View>

            <Text style={styles.info}>
              Fournisseur : {commande.fournisseur.nom}
            </Text>

            {commande.chantier ? (
              <Text style={styles.info}>
                Chantier : {commande.chantier.reference}
              </Text>
            ) : null}

            <Text style={styles.date}>
              Livraison prévue :{" "}
              {commande.dateLivraisonPrevue
                ? new Date(
                    commande.dateLivraisonPrevue,
                  ).toLocaleDateString("fr-FR")
                : "Non définie"}
            </Text>

            <Text style={styles.action}>
              Consulter la commande →
            </Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fa",
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#64748b",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  reference: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f172a",
    flex: 1,
  },
  status: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0369a1",
    backgroundColor: "#e0f2fe",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  info: {
    fontSize: 14,
    color: "#334155",
    marginBottom: 6,
  },
  date: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  action: {
    color: "#0284c7",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 14,
  },
  messageCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },
  emptyText: {
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
  },
  errorText: {
    color: "#dc2626",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#0284c7",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 14,
  },
  retryText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
