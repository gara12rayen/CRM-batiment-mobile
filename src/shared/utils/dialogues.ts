import { Alert, Platform } from "react-native";

/**
 * Confirmation that works on the phone AND in the browser: on the web, Alert.alert of
 * react-native-web shows nothing, so window.confirm / window.alert are used there.
 */
export function confirmer(options: {
  titre: string;
  message: string;
  libelle: string;
  danger?: boolean;
  onConfirmer: () => void;
}) {
  const { titre, message, libelle, danger, onConfirmer } = options;
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.confirm(`${titre}\n\n${message}`)) onConfirmer();
    return;
  }
  Alert.alert(titre, message, [
    { text: "Annuler", style: "cancel" },
    { text: libelle, style: danger ? "destructive" : "default", onPress: onConfirmer },
  ]);
}

export function informer(titre: string, message: string) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") window.alert(`${titre}\n\n${message}`);
    return;
  }
  Alert.alert(titre, message);
}
