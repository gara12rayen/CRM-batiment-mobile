
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useSignalementChantier } from "../viewmodels/useSignalementChantier";
import type { TypeSignalement } from "../services/rapportsChantierService";

type Props = {
  chantierId: number;
  tacheId?: number;
};

const TYPES: { label: string; value: TypeSignalement }[] = [
  { label: "Réserve", value: "RESERVE" },
  { label: "Retard", value: "RETARD" },
  { label: "Incident", value: "INCIDENT" },
];

export function SignalementChantierForm({
  chantierId,
  tacheId,
}: Props) {
  const {
    type,
    setType,
    description,
    setDescription,
    photos,
    loading,
    error,
    success,
    choisirPhotos,
    envoyerSignalement,
  } = useSignalementChantier(chantierId, tacheId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Signaler un problème</Text>

      <Text style={styles.label}>Type de signalement</Text>

      <View style={styles.types}>
        {TYPES.map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.typeButton,
              type === item.value && styles.selectedType,
            ]}
            onPress={() => setType(item.value)}
            disabled={loading}
          >
            <Text
              style={[
                styles.typeText,
                type === item.value && styles.selectedTypeText,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Description du problème</Text>

      <TextInput
        style={styles.input}
        value={description}
        onChangeText={setDescription}
        placeholder="Décrivez le problème rencontré..."
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        editable={!loading}
      />

      <Pressable
        style={styles.photoButton}
        onPress={choisirPhotos}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          Ajouter des photos
        </Text>
      </Pressable>

      {photos.length > 0 && (
        <View style={styles.preview}>
          {photos.map((photo, index) => (
            <Image
              key={`${photo.uri}-${index}`}
              source={{ uri: photo.uri }}
              style={styles.image}
            />
          ))}
        </View>
      )}

      <Pressable
        style={[
          styles.sendButton,
          loading && styles.disabledButton,
        ]}
        onPress={envoyerSignalement}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>
            Envoyer le signalement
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
    padding: 14,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  types: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    minWidth: 85,
    padding: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    alignItems: "center",
  },
  selectedType: {
    backgroundColor: "#0284c7",
    borderColor: "#0284c7",
  },
  typeText: {
    color: "#334155",
    fontWeight: "600",
  },
  selectedTypeText: {
    color: "#ffffff",
  },
  input: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#ffffff",
    color: "#1e293b",
    marginBottom: 12,
  },
  photoButton: {
    backgroundColor: "#475569",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  preview: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  image: {
    width: 75,
    height: 75,
    borderRadius: 8,
  },
  sendButton: {
    backgroundColor: "#0284c7",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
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
