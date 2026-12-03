import Ionicons from "@expo/vector-icons/Ionicons";
import { Dimensions } from "react-native";
import { colors } from "@/core/theme/colors";
import { aLEchelle, facteurEchelle } from "@/core/theme/echelle";

/**
 * Sizes follow the screen like the texts (see echelle.ts), so an icon keeps its place beside its word.
 * Simple line icons, one colour (no emoji, no colour code): grey by default, dark when active.
 * Ionicons names ending in « -outline » are the line version; without it, the filled version.
 */
export type NomIcone =
  | "home"
  | "chatbubbles"
  | "document-text"
  | "construct"
  | "people"
  | "receipt"
  | "build"
  | "grid"
  | "calendar"
  | "checkmark-done"
  | "time"
  | "images"
  | "person-circle"
  | "menu"
  | "close"
  | "notifications"
  | "log-out"
  | "search"
  | "add"
  | "checkmark"
  | "send"
  | "save"
  | "scan"
  | "create"
  | "trash"
  | "call"
  | "navigate"
  | "camera"
  | "mic"
  | "download"
  | "share-social"
  | "eye"
  | "close-circle"
  | "refresh"
  | "checkbox"
  | "square"
  | "checkmark-circle"
  | "ellipse"
  | "folder-open"
  | "alert-circle"
  | "information-circle";

type Props = {
  nom: NomIcone;
  taille?: number;
  /** Filled and dark (open tab / screen) */
  actif?: boolean;
  couleur?: string;
};

export function Icone({ nom, taille = 22, actif = false, couleur }: Props) {
  return (
    <Ionicons
      name={actif ? nom : `${nom}-outline`}
      size={aLEchelle(taille, facteurEchelle(Dimensions.get("window").width))}
      color={couleur ?? (actif ? colors.text.DEFAULT : colors.text.muted)}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
