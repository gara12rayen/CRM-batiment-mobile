import { apiClient, apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { enteteIdempotence } from "@/core/api/idempotency";
import { enregistrerExecuteur, envoyerOuMettreEnAttente } from "@/core/offline/fileEnvoi";
import type { CibleCommentaires, Commentaire } from "../models/Commentaire";

/** /chantiers/:chantierId/taches/:tacheId/commentaires or /portail/sous-traitant/taches/:tacheId/commentaires */
export function cheminCommentaires(cible: CibleCommentaires): string {
  return cible.mode === "chantier"
    ? `${apiEndpoints.chantiers}/${cible.chantierId}/taches/${cible.tacheId}/commentaires`
    : `${apiEndpoints.portailSousTraitant}/taches/${cible.tacheId}/commentaires`;
}

export const listerCommentaires = (cible: CibleCommentaires) =>
  apiRequest<Commentaire[]>(cheminCommentaires(cible));

type CommentairePayload = { cible: CibleCommentaires; texte: string };

// Sent now, or later by the field queue (same key at each attempt: saved once by the API)
enregistrerExecuteur("COMMENTAIRE_TACHE", async (e) => {
  const p = e.payload as CommentairePayload;
  await apiClient.post(
    cheminCommentaires(p.cible),
    { texte: p.texte },
    { headers: enteteIdempotence(e.cle) },
  );
});

/** Without network the comment waits in « Envois en attente » and leaves when the network is back. */
export const envoyerCommentaire = (cible: CibleCommentaires, texte: string, libelle: string) =>
  envoyerOuMettreEnAttente("COMMENTAIRE_TACHE", libelle, { cible, texte: texte.trim() });
