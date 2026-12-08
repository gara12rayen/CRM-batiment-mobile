import { useCameraPermissions } from "expo-camera";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ScanCamera } from "@/features/devis/components/ScanCamera";
import { useScanPv } from "../viewmodels/useScanPv";

type ScanPvViewProps = {
  missionId: number;
};

export function ScanPvView({ missionId }: ScanPvViewProps) {
  const [permission, requestPermission] = useCameraPermissions();

  const {
    installation,
    qrVerification,
    selectedPdf,
    isLoading,
    isVerifying,
    isUploading,
    error,
    successMessage,
    withoutQr,
    handleScan,
    pickPdf,
    continueWithoutQr,
    resetQr,
    submitPv,
  } = useScanPv(missionId);

  if (isLoading || !permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Chargement...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>Accès à la caméra</Text>
          <Text style={styles.description}>
            Autorisez l'accès à la caméra pour scanner le QR code du PV.
          </Text>

          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Autoriser la caméra</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const canUpload =
    installation?.etape === "FINITIONS" &&
    installation.pvAVerifier === false;

  const validQr =
    qrVerification?.valide === true &&
    qrVerification.installation?.id === missionId;

  const canSubmit =
    canUpload &&
    selectedPdf !== null &&
    (validQr || withoutQr);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Scanner le PV de fin de travaux</Text>

        <Text style={styles.description}>
          Mission : {installation?.reference ?? missionId}
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Étape actuelle : {installation?.etape ?? "Inconnue"}
          </Text>
          <Text style={styles.infoText}>
            {installation?.pvAVerifier
              ? "Un PV est déjà en attente de vérification."
              : "Le PV peut être envoyé lorsque la mission est à l'étape FINITIONS."}
          </Text>
        </View>

        {!canUpload && (
          <Text style={styles.warningText}>
            L'envoi du PV n'est pas disponible pour cette mission actuellement.
          </Text>
        )}

        {canUpload && (
          <>
            <Text style={styles.sectionTitle}>1. Vérification du QR code</Text>

            {validQr ? (
              <View style={styles.successBox}>
                <Text style={styles.successTitle}>QR code authentique</Text>
                <Text style={styles.infoText}>
                  {qrVerification?.message}
                </Text>
                <Text style={styles.infoText}>
                  Mission : {qrVerification?.installation?.reference}
                </Text>
              </View>
            ) : withoutQr ? (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  Envoi sans QR code : le bureau devra vérifier le PV.
                </Text>
              </View>
            ) : qrVerification !== null ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error ?? qrVerification.message}
                </Text>
                <Pressable style={styles.secondaryButton} onPress={resetQr}>
                  <Text style={styles.buttonText}>Scanner à nouveau</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.cameraContainer}>
                  <ScanCamera
                    onScan={handleScan}
                    disabled={isVerifying}
                  />
                </View>

                {isVerifying && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator />
                    <Text>Vérification du QR code...</Text>
                  </View>
                )}

                <Pressable
                  style={styles.secondaryButton}
                  onPress={continueWithoutQr}
                  disabled={isVerifying}
                >
                  <Text style={styles.buttonText}>
                    Continuer sans QR (validation bureau)
                  </Text>
                </Pressable>
              </>
            )}

            <Text style={styles.sectionTitle}>2. Document PDF</Text>

            <Pressable style={styles.button} onPress={pickPdf}>
              <Text style={styles.buttonText}>Sélectionner le PV signé (PDF)</Text>
            </Pressable>

            {selectedPdf !== null && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  Fichier : {selectedPdf.name}
                </Text>
                <Text style={styles.infoText}>
                  Taille : {selectedPdf.size ?? "Inconnue"} octets
                </Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>3. Envoyer le PV</Text>

            <Pressable
              style={[
                styles.button,
                (!canSubmit || isUploading) && styles.disabledButton,
              ]}
              disabled={!canSubmit || isUploading}
              onPress={submitPv}
            >
              {isUploading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Envoyer le PV</Text>
              )}
            </Pressable>
          </>
        )}

        {error !== null && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {successMessage !== null && (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>{successMessage}</Text>
          </View>
        )}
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
    gap: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E293B",
  },
  description: {
    fontSize: 15,
    color: "#64748B",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 8,
  },
  cameraContainer: {
    height: 300,
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#64748B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.45,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  infoBox: {
    backgroundColor: "#F1F5F9",
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },
  infoText: {
    color: "#334155",
    fontSize: 14,
  },
  successBox: {
    backgroundColor: "#DCFCE7",
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },
  successTitle: {
    color: "#15803D",
    fontSize: 16,
    fontWeight: "700",
  },
  warningBox: {
    backgroundColor: "#FEF3C7",
    padding: 14,
    borderRadius: 10,
  },
  warningText: {
    color: "#B45309",
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    padding: 14,
    borderRadius: 10,
    gap: 10,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
});
