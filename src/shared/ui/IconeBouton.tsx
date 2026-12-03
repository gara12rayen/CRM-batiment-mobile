import { StyleSheet, type StyleProp, type TextStyle } from "react-native";
import { Icone } from "./Icone";
import { iconeAction } from "./iconeAction";

/**
 * Icon placed beside a button's word, in the same colour as the word (read from its style).
 * Nothing when no icon fits the word (see iconeAction).
 */
export function IconeBouton({
  libelle,
  texteStyle,
}: {
  libelle: string;
  texteStyle?: StyleProp<TextStyle>;
}) {
  const nom = iconeAction(libelle);
  if (!nom) return null;
  const couleur = (StyleSheet.flatten(texteStyle)?.color as string | undefined) ?? undefined;
  return <Icone nom={nom} actif taille={20} couleur={couleur} />;
}
