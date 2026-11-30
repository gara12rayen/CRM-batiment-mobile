
import { useCameraPermissions } from "expo-camera";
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

import { ScanCamera } from "@/features/devis/components/ScanCamera";
import { useScanDevis } from "@/features/devis/viewmodels/useScanDevis";

export function ScanDevisView() {
  const [permission, requestPermission] = useCameraPermissions();

  const {
    scannedData,
    scanError,
    selectedPdf,
    pdfError,
    handleScan,
    pickPdf,
    resetScan,
    isManualMode,
    manualReference,
    manualReferenceError,
    submittedReference,
    openManualMode,
    handleManualReference,
    validateManualReference,
    foundDevis,
    verificationResult,
    verifySelectedDevis,
  } = useScanDevis();

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Chargement de la caméra...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>Accès à la caméra</Text>

          <Text style={styles.description}>
            Autorisez l'accès à la caméra pour scanner le QR code du devis.
          </Text>

          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Autoriser la caméra</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const hasScanContent =
    scannedData !== null || isManualMode || scanError !== null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Scanner un devis signé</Text>

        <Text style={styles.description}>
          Placez le QR code du devis devant la caméra.
        </Text>

        <View
          style={[
            styles.cameraContainer,
            hasScanContent
              ? styles.cameraResultContainer
              : styles.cameraLiveContainer,
          ]}
        >
          {scannedData !== null ? (
            <View style={styles.resultContainer}>
              <Text style={styles.resultTitle}>QR Code détecté</Text>

              <Text style={styles.resultText}>
                Identifiant : {scannedData.id}
              </Text>

              <Text style={styles.resultText}>
                Référence : {scannedData.reference}
              </Text>

              <Text style={styles.resultText}>
                Version : v{scannedData.version}
              </Text>

              <Text style={styles.resultText}>
                Code sécurité : {scannedData.securityCode}
              </Text>
            </View>
          ) : isManualMode ? (
            <View style={styles.manualSection}>
              <Text style={styles.sectionTitle}>Saisie manuelle</Text>

              <Text style={styles.description}>
                Le QR code est illisible ? Saisissez la référence du devis.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Exemple : DEV-2026-0001"
                value={manualReference}
                onChangeText={handleManualReference}
                autoCapitalize="characters"
                autoCorrect={false}
              />

              {manualReferenceError !== null && (
                <Text style={styles.errorText}>
                  {manualReferenceError}
                </Text>
              )}

              <Pressable
                style={styles.button}
                onPress={validateManualReference}
              >
                <Text style={styles.buttonText}>
                  Valider la référence
                </Text>
              </Pressable>

              {submittedReference !== null && foundDevis !== null && (
                <View style={styles.pdfInfo}>
                  <Text style={styles.resultTitle}>Devis trouvé</Text>

                  <Text style={styles.resultText}>
                    Référence : {foundDevis.reference}
                  </Text>

                  <Text style={styles.resultText}>
                    Client : {foundDevis.clientName}
                  </Text>

                  <Text style={styles.resultText}>
                    Objet : {foundDevis.objet}
                  </Text>

                  <Text style={styles.resultText}>
                    Version : v{foundDevis.version}
                  </Text>

                  <Text style={styles.resultText}>
                    Statut : {foundDevis.status}
                  </Text>
                </View>
              )}
            </View>
          ) : scanError !== null ? (
            <View style={styles.resultContainer}>
              <Text style={styles.errorTitle}>QR Code invalide</Text>
              <Text style={styles.resultText}>{scanError}</Text>
            </View>
          ) : (
            <ScanCamera onScan={handleScan} disabled={false} />
          )}
        </View>

        {(scannedData !== null || foundDevis !== null) && (
          <View style={styles.pdfSection}>
            <Text style={styles.sectionTitle}>Document PDF</Text>

            <Pressable style={styles.button} onPress={pickPdf}>
              <Text style={styles.buttonText}>
                Sélectionner le devis PDF
              </Text>
            </Pressable>

            {selectedPdf !== null && (
              <View style={styles.pdfInfo}>
                <Text style={styles.resultText}>
                  Fichier : {selectedPdf.name}
                </Text>

                <Text style={styles.resultText}>
                  Taille : {selectedPdf.size ?? "Inconnue"} octets
                </Text>
              </View>
            )}

            {pdfError !== null && (
              <Text style={styles.errorText}>{pdfError}</Text>
            )}

            {selectedPdf !== null && (
              <View style={styles.testSection}>
                <Text style={styles.sectionTitle}>
                  Tests de vérification
                </Text>

                <Text style={styles.testDescription}>
                  Choisissez un scénario pour simuler la vérification.
                </Text>

                <Pressable
                  style={styles.verifyButton}
                  onPress={() => verifySelectedDevis("conforme")}
                >
                  <Text style={styles.buttonText}>
                    Tester : Devis conforme
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.warningButton}
                  onPress={() => verifySelectedDevis("rature")}
                >
                  <Text style={styles.buttonText}>
                    Tester : Rature détectée
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.dangerButton}
                  onPress={() => verifySelectedDevis("wrong_version")}
                >
                  <Text style={styles.buttonText}>
                    Tester : Mauvaise version
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {verificationResult !== null && (
          <View
            style={[
              styles.verificationContainer,
              verificationResult.status === "to_review"
                ? styles.verificationWarning
                : styles.verificationError,
            ]}
          >
            <Text style={styles.verificationTitle}>
              {verificationResult.title}
            </Text>

            <Text style={styles.verificationMessage}>
              {verificationResult.message}
            </Text>

            {verificationResult.status === "to_review" && (
              <Text style={styles.resultText}>
                Statut : Signé papier – à vérifier
              </Text>
            )}
          </View>
        )}

        {scannedData === null && !isManualMode && (
          <Pressable
            style={styles.manualButton}
            onPress={openManualMode}
          >
            <Text style={styles.manualButtonText}>
              QR illisible ? Saisir la référence manuellement
            </Text>
          </Pressable>
        )}

        {(scannedData !== null ||
          scanError !== null ||
          isManualMode) && (
          <Pressable style={styles.resetButton} onPress={resetScan}>
            <Text style={styles.buttonText}>Recommencer le scan</Text>
          </Pressable>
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

  scrollView: {
    flex: 1,
  },

  contentContainer: {
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 10,
    color: "#1E293B",
  },

  description: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 20,
  },

  cameraContainer: {
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
  },

  cameraLiveContainer: {
    height: 320,
    overflow: "hidden",
  },

  cameraResultContainer: {
    minHeight: 0,
  },

  resultContainer: {
    padding: 20,
    gap: 12,
  },

  resultTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#15803D",
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#DC2626",
  },

  resultText: {
    fontSize: 14,
    color: "#1E293B",
  },

  manualSection: {
    padding: 20,
    gap: 12,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: "#1E293B",
  },

  pdfSection: {
    marginTop: 24,
    gap: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
  },

  pdfInfo: {
    padding: 12,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    gap: 8,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 14,
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  testSection: {
    gap: 10,
    marginTop: 8,
  },

  testDescription: {
    fontSize: 13,
    color: "#64748B",
  },

  verifyButton: {
    backgroundColor: "#15803D",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  warningButton: {
    backgroundColor: "#D97706",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  dangerButton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  verificationContainer: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },

  verificationSuccess: {
    backgroundColor: "#DCFCE7",
  },

  verificationWarning: {
    backgroundColor: "#FEF3C7",
  },

  verificationError: {
    backgroundColor: "#FEE2E2",
  },

  verificationTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
  },

  verificationMessage: {
    fontSize: 14,
    color: "#334155",
  },

  manualButton: {
    backgroundColor: "#EFF6FF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },

  manualButtonText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },

  resetButton: {
    backgroundColor: "#64748B",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
