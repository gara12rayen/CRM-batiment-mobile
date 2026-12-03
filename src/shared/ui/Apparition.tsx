import { useEffect, useRef, type ReactNode } from "react";
import { Animated } from "react-native";
import { delaiApparition, DUREE, useMoinsAnimations } from "./mouvement";

/** First appearance of a row: fades in and rises 6 px, one after the other (once). */
export function Apparition({ index = 0, children }: { index?: number; children: ReactNode }) {
  const reduit = useMoinsAnimations();
  const v = useRef(new Animated.Value(reduit ? 1 : 0)).current;
  useEffect(() => {
    if (reduit) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, {
      toValue: 1,
      duration: DUREE.moyenne,
      delay: delaiApparition(index),
      useNativeDriver: true,
    }).start();
    // once, at mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      style={{
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}
