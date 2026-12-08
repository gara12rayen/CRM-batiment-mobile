
import { useState } from "react";
import { router } from "expo-router";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useMissions } from "../viewmodels/useMissions";

export function MissionsView() {
  const {
    missions,
    isLoading,
    error,
    changeMissionStatus,
  } = useMissions();

  const [refusingMissionId, setRefusingMissionId] =
    useState<number | null>(null);

  const [refusalReason, setRefusalReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAccept = async (missionId: number) => {
    setActionError("");
    setIsSubmitting(true);

    try {
      const success = await changeMissionStatus(
        missionId,
        "accepted",
      );

      if (!success) {
        setActionError(
          "Impossible d'accepter cette mission.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefuse = async (missionId: number) => {
    const motif = refusalReason.trim();

    if (!motif) {
      setActionError("Veuillez saisir le motif du refus.");
      return;
    }

    setActionError("");
    setIsSubmitting(true);

    try {
      const success = await changeMissionStatus(
        missionId,
        "refused",
        motif,
      );

      if (success) {
        setRefusingMissionId(null);
        setRefusalReason("");
        setActionError("");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Chargement des missions...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Missions installateur</Text>

      <Text style={styles.subtitle}>
        Consultez les missions disponibles et leur etat.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {missions.length === 0 ? (
        <Text style={styles.empty}>
          Aucune mission disponible.
        </Text>
      ) : (
        missions.map((mission) => (
          <View key={mission.id} style={styles.card}>
            <Text style={styles.reference}>
              {mission.reference}
            </Text>

            <Pressable
              style={styles.detailsButton}
              onPress={() =>
                router.push({
                  pathname: "/missions/[id]",
                  params: { id: String(mission.id) },
                })
              }
            >
              <Text style={styles.detailsButtonText}>
                Voir details
              </Text>
            </Pressable>

            <Text style={styles.client}>
              {mission.clientName}
            </Text>

            <Text style={styles.info}>
              Adresse : {mission.chantierAddress}
            </Text>

            {mission.clientPhone ? (
              <Text style={styles.info}>
                Téléphone : {mission.clientPhone}
              </Text>
            ) : null}

            <Text style={styles.info}>
              Date souhaitée :{" "}
              {mission.desiredDate
                ? new Date(
                    mission.desiredDate,
                  ).toLocaleDateString("fr-FR")
                : "Non définie"}
            </Text>

            {mission.noteAttribution ? (
              <Text style={styles.info}>
                Note : {mission.noteAttribution}
              </Text>
            ) : null}

            <Text style={styles.sectionTitle}>
              Articles à installer
            </Text>

            {mission.articles.length === 0 ? (
              <Text style={styles.info}>
                Aucun article disponible.
              </Text>
            ) : (
              mission.articles.map((article) => (
                <Text key={article.id} style={styles.info}>
                  {article.name} - Quantité : {article.quantity}
                </Text>
              ))
            )}

            <Text
              style={[
                styles.status,
                mission.status === "accepted" ||
                mission.status === "completed"
                  ? styles.accepted
                  : mission.status === "unassigned"
                    ? styles.unassigned
                    : styles.proposed,
              ]}
            >
              Statut :{" "}
              {mission.status === "proposed"
                ? "Proposée"
                : mission.status === "accepted"
                  ? "Acceptée"
                  : mission.status === "completed"
                    ? "Terminée"
                    : "Non attribuée"}
            </Text>

            {mission.status === "proposed" ? (
              <View style={styles.actions}>
                <Pressable
                  style={[
                    styles.acceptButton,
                    isSubmitting && styles.disabledButton,
                  ]}
                  disabled={isSubmitting}
                  onPress={() => handleAccept(mission.id)}
                >
                  <Text style={styles.buttonText}>
                    Accepter
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.refuseButton,
                    isSubmitting && styles.disabledButton,
                  ]}
                  disabled={isSubmitting}
                  onPress={() => {
                    setRefusingMissionId(mission.id);
                    setRefusalReason("");
                    setActionError("");
                  }}
                >
                  <Text style={styles.buttonText}>
                    Refuser
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {refusingMissionId === mission.id ? (
              <View style={styles.refusalBox}>
                <Text style={styles.sectionTitle}>
                  Motif du refus
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Saisissez le motif du refus..."
                  value={refusalReason}
                  onChangeText={setRefusalReason}
                  multiline
                  editable={!isSubmitting}
                />

                {actionError ? (
                  <Text style={styles.error}>
                    {actionError}
                  </Text>
                ) : null}

                <Pressable
                  style={[
                    styles.refuseButton,
                    isSubmitting && styles.disabledButton,
                  ]}
                  disabled={isSubmitting}
                  onPress={() => handleRefuse(mission.id)}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.buttonText}>
                      Confirmer le refus
                    </Text>
                  )}
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  disabled={isSubmitting}
                  onPress={() => {
                    setRefusingMissionId(null);
                    setRefusalReason("");
                    setActionError("");
                  }}
                >
                  <Text style={styles.cancelText}>
                    Annuler
                  </Text>
                </Pressable>
              </View>
            ) : null}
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
  detailsButton: {
    borderWidth: 1,
    borderColor: "#0284c7",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  detailsButtonText: {
    color: "#0284c7",
    fontWeight: "bold",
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
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 12,
    marginBottom: 8,
  },
  status: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 14,
  },
  proposed: {
    color: "#b45309",
  },
  accepted: {
    color: "#0f766e",
  },
  unassigned: {
    color: "#64748b",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: "#0f766e",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  refuseButton: {
    backgroundColor: "#dc2626",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
  refusalBox: {
    marginTop: 14,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    color: "#1e293b",
  },
  cancelButton: {
    padding: 10,
    alignItems: "center",
  },
  cancelText: {
    color: "#475569",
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
