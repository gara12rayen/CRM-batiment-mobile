import type { NomIcone } from "./Icone";

/**
 * Icon of a button from its first word (same word, same icon everywhere in the app):
 * « Nouveau devis » → add, « Envoyer » → send… null: no icon fits, the word alone.
 */
const REGLES: [RegExp, NomIcone][] = [
  [/^(nouveau|nouvelle|ajouter|créer|preparer|préparer)\b/i, "add"],
  [/^(enregistrer|sauvegarder)\b/i, "save"],
  [/^(envoyer|renvoyer)\b/i, "send"],
  [/^(valider|confirmer|accepter|terminer|marquer)\b/i, "checkmark"],
  [/^(refuser|annuler|rejeter)\b/i, "close-circle"],
  [/^(supprimer|retirer)\b/i, "trash"],
  [/^(modifier|éditer|editer|compléter|completer)\b/i, "create"],
  [/^(scanner|lire)\b/i, "scan"],
  [/^(signer)\b/i, "create"],
  [/^(appeler)\b/i, "call"],
  [/^(itinéraire|itineraire)\b/i, "navigate"],
  [/^(prendre|photographier|photo)\b/i, "camera"],
  [/^(enregistrer une note|note vocale)\b/i, "mic"],
  [/^(télécharger|telecharger|pdf)\b/i, "download"],
  [/^(partager)\b/i, "share-social"],
  [/^(voir|ouvrir|consulter)\b/i, "eye"],
  [/^(réessayer|reessayer|actualiser)\b/i, "refresh"],
  [/^(se déconnecter|déconnexion)\b/i, "log-out"],
  [/^(rechercher|chercher)\b/i, "search"],
];

export function iconeAction(libelle: string): NomIcone | null {
  const t = libelle.trim();
  if (/^enregistrer une note vocale/i.test(t)) return "mic";
  for (const [motif, icone] of REGLES) if (motif.test(t)) return icone;
  return null;
}
