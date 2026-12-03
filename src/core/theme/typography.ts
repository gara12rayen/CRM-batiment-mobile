import { POLICES } from "./fonts";

export { taille, tailleProche, type Taille } from "./taille";

/** Text sizes of the maquette: body 16, secondary 14, section 18, screen title 28. */
export const typography = {
  title: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -0.5, lineHeight: 34 },
  subtitle: { fontSize: 18, fontWeight: "700" as const },
  body: { fontSize: 16, fontWeight: "400" as const, lineHeight: 23 },
  caption: { fontSize: 14, fontWeight: "400" as const },
} as const;

export { POLICES };

/** Soft shadow of the white cards (iOS shadow*, Android elevation, web boxShadow). */
export const ombre = {
  shadowColor: "#0F172A",
  shadowOpacity: 0.06,
  shadowRadius: 3,
  shadowOffset: { width: 0, height: 1 },
  elevation: 1,
} as const;
