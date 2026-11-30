import { useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { secureStorage } from "@/core/storage/secure-storage";

export default function DevTokenRoute() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState("");

  async function handleScan(data: string) {
    if (scanned) return;
    setScanned(true);

    if (data.split(".").length !== 3) {
      setError("QR Code invalide. Réessayez.");
      return;
    }

    try {
      await secureStorage.setItem("accessToken", data);
      router.replace("/chantiers");
    } catch {
      setError("Impossible d'enregistrer le token.");
    }
  }

  if (!permission) {
    return <View style={styles.container}><Text>Chargement caméra...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Autorisation caméra</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Autoriser la caméra</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Chantiers</Text>
      <Text style={styles.description}>Scannez le QR Code affiché sur votre ordinateur.</Text>

      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={scanned ? undefined : ({ data }) => handleScan(data)}
        />
      </View>

      {error ? (
        <>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.button} onPress={() => { setError(""); setScanned(false); }}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#f4f7fa" },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 8, textAlign: "center" },
  description: { color: "#64748b", marginBottom: 20, textAlign: "center" },
  cameraContainer: { height: 350, overflow: "hidden", borderRadius: 16 },
  camera: { flex: 1 },
  error: { color: "#dc2626", marginTop: 16, textAlign: "center" },
  button: { backgroundColor: "#2563eb", padding: 16, borderRadius: 12, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#fff", fontWeight: "600" },
});
