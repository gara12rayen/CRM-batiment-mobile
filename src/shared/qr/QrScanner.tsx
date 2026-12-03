import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { CameraView, useCameraPermissions } from "expo-camera";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { AutorisationRefusee } from "@/shared/permissions/AutorisationRefusee";
import { TEXTES_AUTORISATION } from "@/shared/permissions/autorisation";
import { estErreurQr, lireQrBatiflow, type QrBatiflow } from "./qrBatiflow";
import { IconeBouton } from "@/shared/ui/IconeBouton";

type Props = {
  /** Document expected on this screen */
  attendu: "DEV" | "PV";
  /** A valid BATIFLOW QR was read. The scanner stays paused until `relancer` changes. */
  onLu: (qr: QrBatiflow) => void;
  /** « QR code illisible » : the screen offers another way (choose the quote by hand) */
  onRepli: () => void;
  /** Message of the calling screen (e.g. answer of the API), shown under the camera */
  message?: string | null;
  /** The calling screen is checking the QR (spinner, camera paused) */
  enCours?: boolean;
  /** Change this number to scan again (after an API refusal) */
  relancer?: number;
};

/**
 * Reusable QR reader (partie 1): real camera (expo-camera), BATIFLOW format checked on the
 * phone with a clear message, fallback button when the QR cannot be read, permission
 * explained before the system question and « Ouvrir les réglages » after a refusal.
 */
export function QrScanner({ attendu, onLu, onRepli, message, enCours, relancer = 0 }: Props) {
  const [permission, demander] = useCameraPermissions();
  const [pause, setPause] = useState<number | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const bloque = enCours || pause === relancer;
  const texteRepli = attendu === "DEV" ? "Choisir le devis à la main" : "Continuer sans QR code";

  if (!permission) return <ActivityIndicator style={styles.chargement} color={colors.brand[700]} />;

  if (!permission.granted) {
    if (!permission.canAskAgain) return <AutorisationRefusee type="camera" />;
    return (
      <View style={styles.explication}>
        <Text style={styles.titre}>Autoriser l’appareil photo</Text>
        <Text style={styles.texte}>
          L’application en a besoin {TEXTES_AUTORISATION.camera.pourquoi}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => void demander()} style={styles.bouton}>
          <Text style={styles.boutonTexte}>Autoriser</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onRepli} style={styles.repli}>
          <Text style={styles.repliTexte}>{texteRepli}</Text>
        </Pressable>
      </View>
    );
  }

  const lu = (brut: string) => {
    if (bloque) return;
    const r = lireQrBatiflow(brut, attendu);
    setPause(relancer);
    if (estErreurQr(r)) {
      setErreur(r.message);
      return;
    }
    setErreur(null);
    onLu(r);
  };

  return (
    <View style={styles.bloc}>
      <View style={styles.cadreCamera}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={bloque ? undefined : (r) => lu(r.data)}
        />
        <View pointerEvents="none" style={styles.viseur} />
        {enCours ? (
          <ActivityIndicator style={styles.spinner} color={colors.white} size="large" />
        ) : null}
      </View>
      <Text style={styles.aide}>
        Placez le QR code imprimé sur le {attendu === "DEV" ? "devis" : "PV"} dans le cadre.
      </Text>
      {erreur || message ? (
        <Text accessibilityRole="alert" style={styles.erreur}>
          {erreur ?? message}
        </Text>
      ) : null}
      {pause === relancer && !enCours && (erreur || message) ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setErreur(null);
            setPause(null);
          }}
          style={styles.bouton}
        >
          <IconeBouton libelle="Scanner à nouveau" texteStyle={styles.boutonTexte} />
          <Text style={styles.boutonTexte}>Scanner à nouveau</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" onPress={onRepli} style={styles.repli}>
        <Text style={styles.repliTexte}>QR code illisible ? {texteRepli}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chargement: { marginTop: spacing.xl },
  bloc: { gap: spacing.sm },
  cadreCamera: {
    height: 320,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors.black,
    alignItems: "center",
    justifyContent: "center",
  },
  viseur: { width: 220, height: 220, borderWidth: 3, borderColor: colors.white, borderRadius: 16 },
  spinner: { position: "absolute" },
  aide: { color: colors.text.muted, textAlign: "center" },
  erreur: { color: colors.status.error, fontWeight: "600", textAlign: "center" },
  explication: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  titre: { fontWeight: "700", fontSize: taille.corps, color: colors.text.DEFAULT },
  texte: { color: colors.text.DEFAULT },
  bouton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.brand[700],
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  repli: { paddingVertical: spacing.sm, alignItems: "center" },
  repliTexte: { color: colors.brand[700], fontWeight: "600" },
});
