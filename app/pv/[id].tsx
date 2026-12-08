import { useLocalSearchParams } from "expo-router";
import { Text, View, StyleSheet } from "react-native";

import { ScanPvView } from "@/features/pv/views/ScanPvView";

export default function ScanPvScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const missionId = Number(id);

  if (!Number.isInteger(missionId) || missionId <= 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>
          Identifiant de mission invalide.
        </Text>
      </View>
    );
  }

  return <ScanPvView missionId={missionId} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  error: {
    color: "#DC2626",
    fontSize: 16,
  },
});
