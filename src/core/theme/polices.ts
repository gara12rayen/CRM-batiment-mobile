import { familleDe } from "./fonts";

/**
 * Set once the BATILIA fonts are loaded (app/_layout.tsx). Before that, or when loading failed,
 * texts keep the system font instead of naming a font that is not there.
 */
let pretes = false;

export const marquerPolicesPretes = () => {
  pretes = true;
};

export const policesPretes = () => pretes;

/** For texts drawn outside our Text (navigation headers): the BATILIA font once loaded. */
export function stylePolice(poids: "600" | "700" | "800") {
  return pretes ? { fontFamily: familleDe(poids) } : { fontWeight: poids };
}
