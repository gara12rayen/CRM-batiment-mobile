import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/**
 * Motion of BATILIA: short and useful only (answer to a touch, first appearance of a list,
 * numbers that count up). Everything stops when the phone asks for reduced motion.
 */
export const DUREE = { courte: 140, moyenne: 240, longue: 600 } as const;

/** true when the phone setting « reduce motion » is on. */
export function useMoinsAnimations(): boolean {
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    let actif = true;
    void AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => actif && setReduit(!!v))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v: boolean) =>
      setReduit(!!v),
    );
    return () => {
      actif = false;
      sub?.remove?.();
    };
  }, []);
  return reduit;
}

/** Delay of the n-th row when a list appears (the first 8 only, then all at once). */
export const delaiApparition = (index: number) => Math.min(index, 8) * 35;
