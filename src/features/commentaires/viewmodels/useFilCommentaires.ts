import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import {
  erreurTexte,
  trier,
  type CibleCommentaires,
  type Commentaire,
} from "../models/Commentaire";
import { envoyerCommentaire, listerCommentaires } from "../services/commentaires.service";

/**
 * Thread of one task: loads the comments (oldest first), sends a new one.
 * Without network the comment is kept in the field queue and shown « en attente d'envoi ».
 */
export function useFilCommentaires(cible: CibleCommentaires, libelleTache: string) {
  const [commentaires, setCommentaires] = useState<Commentaire[]>([]);
  const [enAttente, setEnAttente] = useState<string[]>([]);
  const [texte, setTexte] = useState("");
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const cleCible =
    cible.mode === "chantier" ? `c${cible.chantierId}-${cible.tacheId}` : `p${cible.tacheId}`;

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      setCommentaires(trier(await listerCommentaires(cible)));
    } catch (e) {
      setErreur(getErrorMessage(e, "Les commentaires n’ont pas pu être chargés."));
    } finally {
      setChargement(false);
    }
    // cleCible stands for the target (same task = same key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleCible]);

  useEffect(() => {
    void charger();
  }, [charger]);

  const envoyer = async () => {
    const probleme = erreurTexte(texte);
    if (probleme) {
      setErreur(probleme);
      return;
    }
    setEnvoi(true);
    setErreur(null);
    const contenu = texte.trim();
    try {
      const resultat = await envoyerCommentaire(cible, contenu, `Commentaire — ${libelleTache}`);
      setTexte("");
      if (resultat === "en_attente") setEnAttente((l) => [...l, contenu]);
      else await charger();
    } catch (e) {
      setErreur(getErrorMessage(e, "Le commentaire n’a pas pu être envoyé."));
    } finally {
      setEnvoi(false);
    }
  };

  return {
    commentaires,
    enAttente,
    texte,
    setTexte,
    chargement,
    envoi,
    erreur,
    envoyer,
    recharger: charger,
  };
}
