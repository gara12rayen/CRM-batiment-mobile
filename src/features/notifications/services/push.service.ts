import { Platform } from "react-native";
import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { apiClient } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { secureStorage } from "@/core/storage/secure-storage";

/**
 * Push notifications of the phone (Expo).
 * - the OS question is asked only after our own explanation (AutorisationNotificationsModal)
 * - the Expo token is sent to the API (POST /mobile/appareils) and kept on the phone,
 *   so it can be removed at logout (DELETE /mobile/appareils/:jeton)
 * - Expo Go on Android cannot receive push (SDK 53+): the list, the counter and the
 *   « read » marks still work; push needs a development build (APK).
 */

const CLE_JETON = "pushToken";
const CLE_DEMANDE_FAITE = "notifAutorisationDemandee";

export type EtatPush = "active" | "refusee" | "a_demander" | "expo_go" | "non_supportee" | "erreur";

export const MESSAGES_PUSH: Record<EtatPush, string> = {
  active: "Activées sur ce téléphone.",
  refusee: "Refusées. Vous pouvez les autoriser dans les réglages du téléphone.",
  a_demander: "Pas encore activées.",
  expo_go:
    "Expo Go ne reçoit pas les notifications push sur Android. La liste reste à jour dans l’application.",
  non_supportee: "Non disponibles sur cet appareil.",
  erreur: "Inscription impossible pour le moment. Réessayez plus tard.",
};

// Foreground: show the banner too (otherwise nothing appears while the app is open).
// Web (browser tests): no push at all, the list and the counter still work.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Expo Go on Android has no push (since SDK 53). isRunningInExpoGo() is Expo's own check;
 * the two Constants values are kept as a fallback.
 */
const estExpoGoAndroid = () =>
  Platform.OS === "android" &&
  (isRunningInExpoGo() ||
    Constants.executionEnvironment === "storeClient" ||
    Constants.appOwnership === "expo");

function projectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  return (
    extra?.eas?.projectId ??
    Constants.easConfig?.projectId ??
    (process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() || undefined)
  );
}

/**
 * Android channel of the pushes. Never blocks the app: in Expo Go (or if the system refuses)
 * the call fails, the notifications in the app keep working, only the push is missing.
 */
async function canalAndroid() {
  if (Platform.OS !== "android" || estExpoGoAndroid()) return;
  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifications BATILIA",
      importance: Notifications.AndroidImportance.HIGH,
    });
  } catch (error) {
    console.warn("Push : canal Android non créé.", error);
  }
}

/** Current state, without asking anything. */
export async function etatPush(): Promise<EtatPush> {
  if (Platform.OS === "web") return "non_supportee";
  if (estExpoGoAndroid()) return "expo_go";
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status === "granted") return "active";
    if (status === "denied") return "refusee";
    return "a_demander";
  } catch (error) {
    console.warn("Push : état de l’autorisation illisible.", error);
    return "erreur";
  }
}

/** True when our explanation should be shown (never asked, OS not decided yet). */
export async function doitProposerAutorisation(): Promise<boolean> {
  if ((await etatPush()) !== "a_demander") return false;
  return (await secureStorage.getItem(CLE_DEMANDE_FAITE)) !== "1";
}

/** « Plus tard »: the explanation is not shown again (the profile keeps an « Activer » button). */
export async function reporterAutorisation(): Promise<void> {
  await secureStorage.setItem(CLE_DEMANDE_FAITE, "1");
}

/** Asks the OS (after our explanation), then registers the phone. */
export async function activerPush(): Promise<EtatPush> {
  await secureStorage.setItem(CLE_DEMANDE_FAITE, "1");
  const etat = await etatPush();
  if (etat === "expo_go" || etat === "non_supportee") return etat;
  try {
    await canalAndroid();
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") return "refusee";
  } catch (error) {
    console.warn("Push : autorisation impossible.", error);
    return "erreur";
  }
  return inscrireAppareil();
}

/**
 * Sends the token to the API. Called after login when the permission is already given
 * (the token can change after a reinstall).
 */
export async function inscrireAppareil(): Promise<EtatPush> {
  const etat = await etatPush();
  if (etat !== "active") return etat;
  try {
    await canalAndroid();
    const id = projectId();
    if (!id) {
      console.warn("Push : projectId EAS absent (app.json → extra.eas.projectId).");
      return "erreur";
    }
    const { data: jeton } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    await apiClient.post(apiEndpoints.appareils.enregistrer, {
      jeton,
      plateforme: Platform.OS === "ios" ? "ios" : "android",
      nom: (Constants.deviceName ?? "").slice(0, 100) || undefined,
    });
    await secureStorage.setItem(CLE_JETON, jeton);
    return "active";
  } catch (error) {
    console.warn("Push : inscription impossible.", error);
    return "erreur";
  }
}

/** Expo token registered by this phone (sent to POST /auth/logout at logout). */
export const lireJetonPush = () => secureStorage.getItem(CLE_JETON);
export const oublierJetonPush = () => secureStorage.deleteItem(CLE_JETON);

/**
 * Fallback when there is no refresh token (session opened before the mobile login):
 * DELETE /mobile/appareils/:jeton with the access token. Never blocks logout.
 * Normal case: POST /auth/logout (features/auth/services/logoutService.ts).
 */
export async function desinscrireAppareil(): Promise<void> {
  const jeton = await secureStorage.getItem(CLE_JETON);
  if (!jeton) return;
  try {
    await apiClient.delete(apiEndpoints.appareils.retirer(jeton), { timeout: 5000 });
  } catch (error) {
    console.warn("Push : désinscription non envoyée.", error);
  } finally {
    await secureStorage.deleteItem(CLE_JETON);
  }
}
