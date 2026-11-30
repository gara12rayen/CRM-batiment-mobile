import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { usePhotosAvancement } from "../viewmodels/usePhotosAvancement";

type Props = {
  tacheId: number;
};

export function PhotosAvancementSection({ tacheId }: Props) {
  const {
    photos,
    moment,
    setMoment,
    loading,
    error,
    success,
    choisirPhotos,
    envoyerPhotos,
  } = usePhotosAvancement(tacheId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Photos d'avancement</Text>

      <Text style={styles.label}>Moment de la photo</Text>

      <View style={styles.moments}>
        <Pressable
          style={[
            styles.momentButton,
            moment === "AVANT" && styles.selectedMoment,
          ]}
          onPress={() => setMoment("AVANT")}
          disabled={loading}
        >
          <Text
            style={[
              styles.momentText,
              moment === "AVANT" && styles.selectedMomentText,
            ]}
          >
            AVANT
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.momentButton,
            moment === "APRES" && styles.selectedMoment,
          ]}
          onPress={() => setMoment("APRES")}
          disabled={loading}
        >
          <Text
            style={[
              styles.momentText,
              moment === "APRES" && styles.selectedMomentText,
            ]}
          >
            APRES
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.selectButton}
        onPress={choisirPhotos}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          Sélectionner des photos
        </Text>
      </Pressable>

      {photos.length > 0 ? (
        <>
          <Text style={styles.label}>
            {photos.length} photo(s) sélectionnée(s)
          </Text>

          <View style={styles.preview}>
            {photos.map((photo, index) => (
              <Image
                key={`${photo.uri}-${index}`}
                source={{ uri: photo.uri }}
                style={styles.image}
              />
            ))}
          </View>

          <Pressable
            style={[
              styles.sendButton,
              loading && styles.disabledButton,
            ]}
            onPress={envoyerPhotos}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>
                Envoyer les photos
              </Text>
            )}
          </Pressable>
        </>
      ) : null}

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
  },
  moments: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  momentButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
  },
  selectedMoment: {
    backgroundColor: "#0284c7",
    borderColor: "#0284c7",
  },
  momentText: {
    color: "#334155",
    fontWeight: "600",
  },
  selectedMomentText: {
    color: "#ffffff",
  },
  selectButton: {
    backgroundColor: "#475569",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  sendButton: {
    backgroundColor: "#0284c7",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  preview: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  image: {
    width: 85,
    height: 85,
    borderRadius: 8,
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