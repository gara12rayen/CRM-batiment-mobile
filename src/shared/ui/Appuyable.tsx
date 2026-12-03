import { useRef, type ReactNode } from "react";
import { Animated, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { useMoinsAnimations } from "./mouvement";

type Props = Omit<PressableProps, "style" | "children"> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** How far it sinks on touch (0.98 for rows and buttons) */
  echelle?: number;
};

/** Pressable that sinks a little under the finger and comes back with a spring. */
export function Appuyable({
  style,
  children,
  echelle = 0.98,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const v = useRef(new Animated.Value(1)).current;
  const reduit = useMoinsAnimations();
  const aller = (to: number) =>
    reduit
      ? v.setValue(1)
      : Animated.spring(v, {
          toValue: to,
          useNativeDriver: true,
          speed: 40,
          bounciness: 0,
        }).start();
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        aller(echelle);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        aller(1);
        onPressOut?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
