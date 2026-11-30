
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { PhotosAvancementSection } from "../components/PhotosAvancementSection";
import { SignalementChantierForm } from "../components/SignalementChantierForm";
import { TaskProgressSection } from "../components/TaskProgressSection";

import { useChantierDetail } from "../viewmodels/useChantierDetail";
import { useChecklistChantier } from "../viewmodels/useChecklistChantier";

type Props = {
  chantierId: number;
};

export function ChantierDetailView({ chantierId }: Props) {
  const { chantier, loading, error, refresh } =
    useChantierDetail(chantierId);

  const {
    updatingItemId,
    error: checklistError,
    toggleItem,
  } = useChecklistChantier(refresh);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text>Chargement du chantier...</Text>
      </View>
    );
  }

  if (error || !chantier) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error ?? "Chantier introuvable."}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => void refresh()}
        >
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{chantier.reference}</Text>

      <Text style={styles.info}>
        Adresse : {chantier.adresse}
      </Text>

      <Text style={styles.info}>
        Client : {chantier.client?.nom ?? "Non renseigné"}
      </Text>

      <Text style={styles.info}>
        Statut : {chantier.statut}
      </Text>

      <Text style={styles.sectionTitle}>
        Avancement général
      </Text>

      <Text style={styles.progressText}>
        {chantier.avancement} %
      </Text>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(100, Math.max(0, chantier.avancement))}%`,
            },
          ]}
        />
      </View>

      <Text style={styles.sectionTitle}>
        Mes tâches ({chantier.taches.length})
      </Text>

      {chantier.taches.length === 0 ? (
        <Text style={styles.empty}>
          Aucune tâche disponible pour ce chantier.
        </Text>
      ) : (
        chantier.taches.map((tache) => (
          <View key={tache.id} style={styles.card}>
            <Text style={styles.taskTitle}>
              {tache.libelle}
            </Text>

            {tache.description ? (
              <Text style={styles.info}>
                {tache.description}
              </Text>
            ) : null}

            <Text style={styles.info}>
              Statut : {tache.statut}
            </Text>

            <Text style={styles.info}>
              Avancement : {tache.avancement} %
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(100, Math.max(0, tache.avancement))}%`,
                  },
                ]}
              />
            </View>

            {tache.commentaire ? (
              <Text style={styles.info}>
                Commentaire : {tache.commentaire}
              </Text>
            ) : null}

            <TaskProgressSection
              tacheId={tache.id}
              avancementInitial={tache.avancement}
              statutInitial={tache.statut}
              commentaireInitial={tache.commentaire}
              refresh={refresh}
            />

            <Text style={styles.sectionTitle}>
              Checklist
            </Text>

            {tache.checklist.length === 0 ? (
              <Text style={styles.empty}>
                Aucune étape dans cette checklist.
              </Text>
            ) : (
              tache.checklist.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.checklistItem}
                  disabled={updatingItemId !== null}
                  onPress={() =>
                    void toggleItem(tache.id, item.id, item.fait)
                  }
                >
                  <View
                    style={[
                      styles.checkbox,
                      item.fait && styles.checkboxChecked,
                    ]}
                  >
                    {item.fait ? (
                      <Text style={styles.checkboxCheck}>✓</Text>
                    ) : null}
                  </View>

                  <Text style={styles.checklistLabel}>
                    {item.libelle}
                  </Text>

                  {updatingItemId === item.id ? (
                    <ActivityIndicator
                      size="small"
                      color="#0284c7"
                    />
                  ) : null}
                </Pressable>
              ))
            )}

            <PhotosAvancementSection tacheId={tache.id} />
          </View>
        ))
      )}

      {checklistError ? (
        <Text style={styles.error}>
          {checklistError}
        </Text>
      ) : null}

      <SignalementChantierForm chantierId={chantier.id} />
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
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
  },
  info: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 18,
    marginBottom: 10,
  },
  progressText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0284c7",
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
  card: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
  },
  empty: {
    color: "#64748b",
    marginBottom: 10,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: "#94a3b8",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#0284c7",
    borderColor: "#0284c7",
  },
  checkboxCheck: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  checklistLabel: {
    flex: 1,
    fontSize: 14,
    color: "#475569",
  },
  error: {
    color: "#dc2626",
    textAlign: "center",
    marginVertical: 8,
  },
  button: {
    backgroundColor: "#0284c7",
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
