
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  useTaskProgress,
  type TaskStatus,
} from "../viewmodels/useTaskProgress";

type Props = {
  tacheId: number;
  avancementInitial: number;
  statutInitial: string;
  commentaireInitial: string | null;
  refresh: () => Promise<void>;
};

const STATUTS: { label: string; value: TaskStatus }[] = [
  { label: "À faire", value: "A_FAIRE" },
  { label: "En cours", value: "EN_COURS" },
  { label: "Bloquée", value: "BLOQUEE" },
  { label: "Terminée", value: "TERMINEE" },
];

export function TaskProgressSection({
  tacheId,
  avancementInitial,
  statutInitial,
  commentaireInitial,
  refresh,
}: Props) {
  const [statut, setStatut] = useState<TaskStatus>(
    STATUTS.some((item) => item.value === statutInitial)
      ? (statutInitial as TaskStatus)
      : "A_FAIRE",
  );

  const [avancement, setAvancement] = useState(
    String(avancementInitial),
  );

  const [commentaire, setCommentaire] = useState(
    commentaireInitial ?? "",
  );

  const {
    updatingTaskId,
    error,
    success,
    updateTask,
  } = useTaskProgress(refresh);

  const loading = updatingTaskId === tacheId;

  const enregistrer = () => {
    const valeur = Number(avancement);

    if (
      avancement.trim() === "" ||
      !Number.isInteger(valeur) ||
      valeur < 0 ||
      valeur > 100
    ) {
      return;
    }

    void updateTask({
      tacheId,
      statut,
      avancement: valeur,
      commentaire: commentaire.trim() || null,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mise à jour de la tâche</Text>

      <Text style={styles.label}>Statut</Text>

      <View style={styles.statusList}>
        {STATUTS.map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.statusButton,
              statut === item.value && styles.selectedStatus,
            ]}
            onPress={() => setStatut(item.value)}
            disabled={loading}
          >
            <Text
              style={[
                styles.statusText,
                statut === item.value && styles.selectedStatusText,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Avancement (%)</Text>

      <TextInput
        style={styles.input}
        value={avancement}
        onChangeText={setAvancement}
        keyboardType="number-pad"
        placeholder="Exemple : 50"
        editable={!loading}
        maxLength={3}
      />

      <Text style={styles.label}>Commentaire (facultatif)</Text>

      <TextInput
        style={[styles.input, styles.commentInput]}
        value={commentaire}
        onChangeText={setCommentaire}
        placeholder="Ajouter un commentaire..."
        multiline
        editable={!loading}
      />

      <Pressable
        style={[
          styles.saveButton,
          loading && styles.disabledButton,
        ]}
        onPress={enregistrer}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.saveButtonText}>
            Enregistrer les modifications
          </Text>
        )}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {success ? <Text style={styles.success}>{success}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#f8fafc",
    borderRadius: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 8,
    marginTop: 8,
  },
  statusList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusButton: {
    padding: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  selectedStatus: {
    backgroundColor: "#0284c7",
    borderColor: "#0284c7",
  },
  statusText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedStatusText: {
    color: "#ffffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#ffffff",
    color: "#1e293b",
  },
  commentInput: {
    minHeight: 75,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#0284c7",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  saveButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
  error: {
    color: "#dc2626",
    marginTop: 10,
  },
  success: {
    color: "#15803d",
    marginTop: 10,
  },
});
