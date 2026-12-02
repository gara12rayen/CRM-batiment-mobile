import type { ComponentProps } from "react";
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { familleDe } from "@/core/theme/fonts";
import { policesPretes } from "@/core/theme/polices";

/**
 * Plus Jakarta Sans everywhere: the weight of the style picks the font file (Android ignores
 * `fontWeight` with a custom font). A style that names its own `fontFamily` is kept as is.
 */
function avecPolice(style: StyleProp<TextStyle>): StyleProp<TextStyle> {
  if (!policesPretes()) return style;
  const plat = StyleSheet.flatten(style) ?? {};
  if (plat.fontFamily) return style;
  return [style, { fontFamily: familleDe(plat.fontWeight), fontWeight: "normal" }];
}

/** Same props as React Native's Text (ref included). */
export function Text({ style, ...props }: ComponentProps<typeof RNText>) {
  return <RNText {...props} style={avecPolice(style)} />;
}

/** Same props as React Native's TextInput (ref included). */
export function TextInput({ style, ...props }: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput {...props} style={avecPolice(style)} />;
}
