/**
 * Text scale of BATILIA: every text uses one of these sizes (then follows the screen, see
 * echelle.ts). legende = dates and small notes, petit = second lines and labels,
 * corps = normal text and buttons, sousTitre = section titles, titre = screen and card titles,
 * grand = big titles and key numbers, chiffre = the total of a quote.
 */
export const taille = {
  legende: 12,
  petit: 14,
  corps: 16,
  sousTitre: 18,
  titre: 22,
  grand: 30,
  chiffre: 44,
} as const;

export type Taille = keyof typeof taille;

/** Nearest size of the scale (the larger one when exactly between two). */
export function tailleProche(px: number): Taille {
  let meilleure: Taille = "corps";
  let ecart = Infinity;
  for (const [nom, valeur] of Object.entries(taille) as [Taille, number][]) {
    const e = Math.abs(valeur - px);
    if (e <= ecart) {
      ecart = e;
      meilleure = nom;
    }
  }
  return meilleure;
}
