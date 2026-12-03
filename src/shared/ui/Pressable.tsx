import { useState } from "react";
import {
  Pressable as RNPressable,
  type PressableProps,
  type PressableStateCallbackType,
} from "react-native";

/**
 * React Native's Pressable, with `style={({ pressed }) => …}` (and function children) resolved
 * here into a plain style.
 *
 * Why: NativeWind (jsxImportSource) wraps every native component. On the phone it drops a style
 * given as a function, so rows lost `flexDirection: "row"` (icon above the word), the active
 * colour and their width. On the web it worked, which hid it. A plain style always passes.
 */
export function Pressable({ style, children, onPressIn, onPressOut, ...rest }: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const etat = { pressed } as PressableStateCallbackType;
  return (
    <RNPressable
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={typeof style === "function" ? style(etat) : style}
    >
      {typeof children === "function" ? children(etat) : children}
    </RNPressable>
  );
}
