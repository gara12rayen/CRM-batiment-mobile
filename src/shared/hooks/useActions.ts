import { useState } from "react";
import { annoncer } from "@/shared/ui/annonce";
import { getErrorMessage } from "@/core/api/api-client";

export type Retour = { type: "succes" | "erreur"; texte: string };

/**
 * Actions of a screen (validate, change a status…): one at a time, then `apres` (usually:
 * reload the data). Success: a short message slides up at the bottom (annonce). Failure: the
 * red message stays on the screen (`retour`). `executer` answers true on success.
 */
export function useActions(apres?: () => Promise<unknown> | void) {
  const [enCours, setEnCours] = useState<string | null>(null);
  const [retour, setRetour] = useState<Retour | null>(null);

  const executer = async (
    nom: string,
    action: () => Promise<unknown>,
    succes: string,
    erreurParDefaut = "L’action n’a pas pu être enregistrée.",
  ): Promise<boolean> => {
    setEnCours(nom);
    setRetour(null);
    try {
      await action();
      annoncer(succes);
      await apres?.();
      return true;
    } catch (e) {
      setRetour({ type: "erreur", texte: getErrorMessage(e, erreurParDefaut) });
      return false;
    } finally {
      setEnCours(null);
    }
  };

  return { enCours, retour, setRetour, executer, effacerRetour: () => setRetour(null) };
}
