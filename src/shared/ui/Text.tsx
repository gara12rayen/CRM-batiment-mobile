import {
  Dimensions,
  Platform,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type StyleProp,
  type TextStyle,
  type TextProps,
  type TextInputProps,
} from "react-native";
import { familleDe } from "@/core/theme/fonts";
import { policesPretes } from "@/core/theme/polices";
import { AGRANDISSEMENT_MAX, aLEchelle, facteurEchelle } from "@/core/theme/echelle";

/** Default size of React Native when a style gives none. */
const TAILLE_PAR_DEFAUT = 14;

/**
 * Every text of BATILIA goes through here:
 * - Plus Jakarta Sans: the weight picks the font file (Android ignores `fontWeight` with a
 *   custom font); a style naming its own `fontFamily` is kept;
 * - sizes follow the screen width (390 px = mock-up size, 90 % to 115 %);
 * - Android: no extra font padding, so an icon and its word line up on the same middle line.
 */
function avecPolice(style: StyleProp<TextStyle>): StyleProp<TextStyle> {
  const plat = StyleSheet.flatten(style) ?? {};
  const k = facteurEchelle(Dimensions.get("window").width);
  const ajout: TextStyle = {};
  if (k !== 1) {
    ajout.fontSize = aLEchelle(plat.fontSize ?? TAILLE_PAR_DEFAUT, k);
    if (typeof plat.lineHeight === "number") ajout.lineHeight = aLEchelle(plat.lineHeight, k);
  }
  if (Platform.OS === "android") ajout.includeFontPadding = false;
  if (policesPretes() && !plat.fontFamily) {
    ajout.fontFamily = familleDe(plat.fontWeight);
    ajout.fontWeight = "normal";
  }
  return [style, ajout];
}

/** Same props as React Native's Text; phone text size kept up to 120 %. */
export function Text({ style, maxFontSizeMultiplier, ...props }: TextProps) {
  return (
    <RNText
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? AGRANDISSEMENT_MAX}
      style={avecPolice(style)}
    />
  );
}

/** Same props as React Native's TextInput. */
export function TextInput({ style, maxFontSizeMultiplier, ...props }: TextInputProps) {
  return (
    <RNTextInput
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? AGRANDISSEMENT_MAX}
      style={avecPolice(style)}
    />
  );
}
