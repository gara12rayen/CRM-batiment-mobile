import { StyleSheet, type StyleProp, type TextStyle } from "react-native";
import { Icone } from "./Icone";

/** Check mark beside the word of the active filter, in the same colour as the word. */
export function CocheFiltre({
  actif,
  texteStyle,
}: {
  actif: boolean;
  texteStyle?: StyleProp<TextStyle>;
}) {
  if (!actif) return null;
  const couleur = StyleSheet.flatten(texteStyle)?.color as string | undefined;
  return <Icone nom="checkmark" actif taille={16} couleur={couleur} />;
}
