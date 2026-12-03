/**
 * Sizes follow the screen: the mock-ups are drawn for a 390 px wide phone; a smaller or larger
 * screen scales texts and icons between 90 % and 115 % (no tiny text, no giant one on tablets).
 */
export const LARGEUR_MAQUETTE = 390;
export const ECHELLE_MIN = 0.9;
export const ECHELLE_MAX = 1.15;
/** The phone's own text size setting is kept, up to 120 % (beyond, the layouts break). */
export const AGRANDISSEMENT_MAX = 1.2;

export function facteurEchelle(largeurEcran: number): number {
  if (!largeurEcran || largeurEcran <= 0) return 1;
  return Math.min(ECHELLE_MAX, Math.max(ECHELLE_MIN, largeurEcran / LARGEUR_MAQUETTE));
}

/** Scaled size, rounded to the half pixel (sharp text). */
export const aLEchelle = (taille: number, facteur: number) => Math.round(taille * facteur * 2) / 2;
