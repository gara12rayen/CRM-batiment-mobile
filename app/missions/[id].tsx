
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { Mission } from "@/features/missions/models/Mission";
import {
  confirmerDateMission,
  getMissionById,
  proposerDateMission,
} from "@/features/missions/services/missionsService";

export default function MissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const missionId = Number(id);

  const [mission, setMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newDate, setNewDate] = useState("");
  const [savingDate, setSavingDate] = useState(false);
  const [dateMessage, setDateMessage] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMission() {
      if (!Number.isInteger(missionId) || missionId <= 0) {
        setError("Identifiant de mission invalide.");
        setLoading(false);
        return;
      }

      try {
        const result = await getMissionById(missionId);
        setMission(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger la mission.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadMission();
  }, [missionId]);

  async function handleConfirmDate() {
    setSavingDate(true);
    setDateError(null);
    setDateMessage(null);

    try {
      const updatedMission = await confirmerDateMission(missionId);
      setMission(updatedMission);
      setDateMessage("La date souhaitée a été confirmée.");
    } catch (err) {
      setDateError(
        err instanceof Error
          ? err.message
          : "Impossible de confirmer la date.",
      );
    } finally {
      setSavingDate(false);
    }
  }

  async function handleProposeDate() {
    const date = newDate.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setDateError("Saisis une date au format AAAA-MM-JJ.");
      return;
    }

    const parsedDate = new Date(`${date}T00:00:00`);
    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      setDateError("La date saisie n'est pas valide.");
      return;
    }

    setSavingDate(true);
    setDateError(null);
    setDateMessage(null);

    try {
      const updatedMission = await proposerDateMission(missionId, date);
      setMission(updatedMission);
      setNewDate("");
      setDateMessage("La nouvelle date a été proposée au bureau.");
    } catch (err) {
      setDateError(
        err instanceof Error
          ? err.message
          : "Impossible de proposer cette date.",
      );
    } finally {
      setSavingDate(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Chargement de la mission...</Text>
      </View>
    );
  }

  if (error || !mission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {error ?? "Mission introuvable."}
          </Text>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const canManageDates =
    mission.status === "accepted" && !mission.confirmedDate;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Détails de la mission</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Référence</Text>
          <Text style={styles.value}>{mission.reference}</Text>

          <Text style={styles.label}>Client</Text>
          <Text style={styles.value}>{mission.clientName}</Text>

          <Text style={styles.label}>Téléphone</Text>
          <Text style={styles.value}>
            {mission.clientPhone ?? "Non renseigné"}
          </Text>

          <Text style={styles.label}>Adresse du chantier</Text>
          <Text style={styles.value}>{mission.chantierAddress}</Text>

          <Text style={styles.label}>Statut</Text>
          <Text style={styles.value}>{mission.status}</Text>

          <Text style={styles.label}>Date souhaitée par le bureau</Text>
          <Text style={styles.value}>
            {mission.desiredDate ?? "Non définie"}
          </Text>

          <Text style={styles.label}>Date proposée par l'installateur</Text>
          <Text style={styles.value}>
            {mission.proposedDate ?? "Aucune proposition"}
          </Text>

          <Text style={styles.label}>Date confirmée</Text>
          <Text style={styles.value}>
            {mission.confirmedDate ?? "Pas encore confirmée"}
          </Text>

          {mission.noteAttribution ? (
            <>
              <Text style={styles.label}>Note d'attribution</Text>
              <Text style={styles.value}>{mission.noteAttribution}</Text>
            </>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Planification</Text>

        {mission.confirmedDate ? (
          <View style={styles.successCard}>
            <Text style={styles.successText}>
              Date d'installation confirmée : {mission.confirmedDate}
            </Text>
          </View>
        ) : canManageDates ? (
          <View style={styles.card}>
            {mission.desiredDate ? (
              <>
                <Text style={styles.label}>
                  Confirmer la date souhaitée par le bureau
                </Text>
                <Pressable
                  style={[
                    styles.confirmButton,
                    savingDate && styles.disabledButton,
                  ]}
                  onPress={handleConfirmDate}
                  disabled={savingDate}
                >
                  <Text style={styles.buttonText}>
                    {savingDate
                      ? "Enregistrement..."
                      : "Confirmer la date souhaitée"}
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.emptyText}>
                Le bureau n'a pas encore indiqué de date.
                Tu peux proposer une date.
              </Text>
            )}

            {mission.proposedDate ? (
              <Text style={styles.pendingText}>
                Proposition envoyée au bureau. En attente de validation.
              </Text>
            ) : null}

            <Text style={styles.label}>Proposer une autre date</Text>
            <TextInput
              style={styles.dateInput}
              value={newDate}
              onChangeText={setNewDate}
              placeholder="AAAA-MM-JJ"
              keyboardType="numbers-and-punctuation"
              editable={!savingDate}
            />

            <Pressable
              style={[
                styles.proposeButton,
                savingDate && styles.disabledButton,
              ]}
              onPress={handleProposeDate}
              disabled={savingDate}
            >
              <Text style={styles.buttonText}>
                {savingDate
                  ? "Enregistrement..."
                  : "Proposer cette date au bureau"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.emptyText}>
            La planification sera disponible après acceptation de la mission.
          </Text>
        )}

        {dateMessage ? (
          <Text style={styles.successText}>{dateMessage}</Text>
        ) : null}

        {dateError ? (
          <Text style={styles.errorText}>{dateError}</Text>
        ) : null}

        <Text style={styles.sectionTitle}>Articles / Prestations</Text>

        {mission.articles.length === 0 ? (
          <Text style={styles.emptyText}>
            Aucun article disponible.
          </Text>
        ) : (
          mission.articles.map((article) => (
            <View key={article.id} style={styles.articleCard}>
              <Text style={styles.value}>{article.name}</Text>
              <Text style={styles.articleQuantity}>
                Quantité : {article.quantity}
              </Text>
              {article.description ? (
                <Text style={styles.description}>
                  {article.description}
                </Text>
              ) : null}
            </View>
          ))
        )}

        <Pressable
          style={styles.scanButton}
          onPress={() =>
            router.push({
              pathname: "/pv/[id]",
              params: { id: String(mission.id) },
            })
          }
        >
          <Text style={styles.buttonText}>Ouvrir le Scan PV</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour aux missions</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: "#1E293B",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 8,
  },
  card: {
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  label: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 6,
  },
  value: {
    color: "#1E293B",
    fontSize: 15,
    fontWeight: "600",
  },
  articleCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  articleQuantity: {
    color: "#475569",
    fontSize: 14,
  },
  description: {
    color: "#64748B",
    fontSize: 13,
  },
  emptyText: {
    color: "#64748B",
    fontSize: 14,
  },
  dateInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: "#1E293B",
  },
  confirmButton: {
    backgroundColor: "#16A34A",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  proposeButton: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  successCard: {
    backgroundColor: "#DCFCE7",
    borderRadius: 12,
    padding: 14,
  },
  successText: {
    color: "#15803D",
    fontSize: 14,
    fontWeight: "600",
  },
  pendingText: {
    color: "#B45309",
    fontSize: 14,
    marginTop: 8,
  },
  scanButton: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },
  secondaryButton: {
    backgroundColor: "#64748B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 15,
    textAlign: "center",
  },
});
