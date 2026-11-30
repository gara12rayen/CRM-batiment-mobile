/**
 * Voice notes: pure helpers (no React) shared by the recorder and the player.
 * 5 minutes in M4A (≈ 5 Mo) stays under the API upload limit (UPLOAD_MAX_MB = 10).
 */
export const DUREE_MAX_SECONDES = 300;

/** Last seconds shown in red before the automatic stop. */
const ALERTE_SECONDES = 30;

/** 65 → « 1:05 » (negative or unknown durations show 0:00). */
export function mmss(secondes: number): string {
  const s = Number.isFinite(secondes) ? Math.max(0, Math.floor(secondes)) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Time left, « soon over » warning, limit reached and filled part (0 → 1) of the bar. */
export function etatDuree(secondes: number, max: number) {
  const restantes = Math.max(0, max - secondes);
  return {
    restantes,
    bientot: restantes <= ALERTE_SECONDES,
    atteinte: secondes >= max,
    part: max > 0 ? Math.min(1, secondes / max) : 0,
  };
}

/** A tap at `x` on a bar `largeur` wide → second to play from (clamped to the file). */
export function positionLecture(x: number, largeur: number, duree: number): number {
  if (largeur <= 0 || duree <= 0) return 0;
  return Math.min(duree, Math.max(0, (x / largeur) * duree));
}
