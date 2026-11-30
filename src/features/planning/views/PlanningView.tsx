
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { usePlanning } from "../viewmodels/usePlanning";

export function PlanningView() {
  const {
    disponibilites,
    loading,
    saving,
    error,
    refresh,
    addDisponibilite,
    removeDisponibilite,
  } = usePlanning();

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [notes, setNotes] = useState("");
  const [disponible, setDisponible] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAdd = async () => {
    setFormError(null);

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(dateDebut) || !datePattern.test(dateFin)) {
      setFormError("Saisissez les dates au format AAAA-MM-JJ.");
      return;
    }

    const debut = new Date(`${dateDebut}T00:00:00`);
    const fin = new Date(`${dateFin}T00:00:00`);

    if (
      Number.isNaN(debut.getTime()) ||
      Number.isNaN(fin.getTime()) ||
      debut.toISOString().slice(0, 10) !== dateDebut ||
      fin.toISOString().slice(0, 10) !== dateFin
    ) {
      setFormError("Veuillez saisir des dates valides.");
      return;
    }

    if (fin < debut) {
      setFormError("La date de fin doit être après la date de début.");
      return;
    }

    const success = await addDisponibilite({
      dateDebut: `${dateDebut}T00:00:00.000Z`,
      dateFin: `${dateFin}T23:59:59.000Z`,
      disponible,
      notes: notes.trim() || null,
    });

    if (success) {
      setDateDebut("");
      setDateFin("");
      setNotes("");
      setDisponible(true);
    }
  };

  const handleDelete = async (id: number) => {
    await removeDisponibilite(id);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text>Chargement du planning...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mon planning</Text>

      <Text style={styles.subtitle}>
        Consultez et gérez vos périodes de disponibilité.
      </Text>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.secondaryButton} onPress={refresh}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Ajouter une disponibilité</Text>

        <Text style={styles.label}>Date de début</Text>
        <TextInput
          style={styles.input}
          value={dateDebut}
          onChangeText={setDateDebut}
          placeholder="2026-12-01"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Date de fin</Text>
        <TextInput
          style={styles.input}
          value={dateFin}
          onChangeText={setDateFin}
          placeholder="2026-12-05"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Votre disponibilité</Text>

        <View style={styles.choiceRow}>
          <Pressable
            style={[
              styles.choiceButton,
              disponible && styles.choiceSelected,
            ]}
            onPress={() => setDisponible(true)}
          >
            <Text
              style={[
                styles.choiceText,
                disponible && styles.choiceTextSelected,
              ]}
            >
              Disponible
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.choiceButton,
              !disponible && styles.choiceSelected,
            ]}
            onPress={() => setDisponible(false)}
          >
            <Text
              style={[
                styles.choiceText,
                !disponible && styles.choiceTextSelected,
              ]}
            >
              Indisponible
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Note (facultatif)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Ajouter une remarque..."
          multiline
          maxLength={500}
        />

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <Pressable
          style={[styles.primaryButton, saving && styles.disabledButton]}
          onPress={handleAdd}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Enregistrer</Text>
          )}
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Mes disponibilités</Text>

      {disponibilites.length === 0 ? (
        <Text style={styles.empty}>
          Aucune disponibilité enregistrée.
        </Text>
      ) : (
        disponibilites.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.dateText}>
              Du {item.dateDebut.slice(0, 10)} au {item.dateFin.slice(0, 10)}
            </Text>

            <Text
              style={[
                styles.status,
                item.disponible ? styles.available : styles.unavailable,
              ]}
            >
              {item.disponible ? "Disponible" : "Indisponible"}
            </Text>

            {item.notes ? (
              <Text style={styles.note}>{item.notes}</Text>
            ) : null}

            <Pressable
              style={styles.deleteButton}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteText}>Supprimer</Text>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    backgroundColor: "#ffffff",
    color: "#1e293b",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  choiceRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  choiceButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
  },
  choiceSelected: {
    backgroundColor: "#0284c7",
    borderColor: "#0284c7",
  },
  choiceText: {
    color: "#475569",
    fontWeight: "600",
  },
  choiceTextSelected: {
    color: "#ffffff",
  },
  primaryButton: {
    backgroundColor: "#0284c7",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#0284c7",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  errorContainer: {
    marginBottom: 16,
  },
  error: {
    color: "#dc2626",
    marginBottom: 10,
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 16,
  },
  dateText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  status: {
    fontWeight: "600",
    marginBottom: 8,
  },
  available: {
    color: "#15803d",
  },
  unavailable: {
    color: "#dc2626",
  },
  note: {
    color: "#64748b",
    marginBottom: 10,
  },
  deleteButton: {
    alignSelf: "flex-end",
    padding: 8,
  },
  deleteText: {
    color: "#dc2626",
    fontWeight: "600",
  },
});
