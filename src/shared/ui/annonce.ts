/**
 * Short message that slides up at the bottom after an action (« Devis envoyé »), instead of a
 * pop-up to close. Plain module so viewmodels can call `annoncer` without React.
 * Shown by <Annonces /> (mounted once in app/_layout.tsx).
 */
export type TonAnnonce = "succes" | "info" | "erreur";
export type Annonce = { id: number; texte: string; ton: TonAnnonce; duree: number };

type Ecouteur = (a: Annonce | null) => void;

let suivant = 1;
let courante: Annonce | null = null;
const ecouteurs = new Set<Ecouteur>();

/** Reading time: 2.5 s, plus a little for long messages, 6 s at most. */
export function dureeLecture(texte: string): number {
  return Math.min(6000, 2500 + Math.max(0, texte.length - 30) * 40);
}

/** Shows a message (it replaces the one on screen). */
export function annoncer(texte: string, ton: TonAnnonce = "succes"): Annonce {
  courante = { id: suivant++, texte, ton, duree: dureeLecture(texte) };
  ecouteurs.forEach((e) => e(courante));
  return courante;
}

/** Hides the message `id` (or the current one); ignored if a newer one is shown. */
export function retirerAnnonce(id?: number) {
  if (!courante || (id !== undefined && courante.id !== id)) return;
  courante = null;
  ecouteurs.forEach((e) => e(null));
}

export function ecouterAnnonces(e: Ecouteur): () => void {
  ecouteurs.add(e);
  return () => {
    ecouteurs.delete(e);
  };
}

export function annonceCourante(): Annonce | null {
  return courante;
}
