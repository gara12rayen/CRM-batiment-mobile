import { useCallback, useEffect, useState } from "react";
import { nouvelleCleIdempotence } from "@/core/api/idempotency";
import { useChantiersOuverts } from "@/features/chantier-fiche/viewmodels/useChantiersOuverts";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { aujourdHui, lireJour, texteDuJour } from "@/shared/utils/dates";
import { decalerMois, lireHeures, messageJour, texteHeures } from "../models/Pointage";
import { getMesPointages, pointer, supprimerPointage } from "../services/pointages.service";

/** « Heures » of the sous-traitant: one month at a time, entry of one day on one job site. */
export function useHeuresViewModel() {
  const [mois, setMois] = useState(() => aujourdHui().slice(0, 7));
  const charger = useCallback(() => getMesPointages(mois), [mois]);
  const d = useDonnees(charger, "Impossible de charger vos heures.");
  const a = useActions(d.recharger);

  const c = useChantiersOuverts();
  const [chantierId, setChantierId] = useState<number | null>(null);
  const [jourTexte, setJourTexte] = useState(() => texteDuJour(aujourdHui()));
  const [heuresTexte, setHeuresTexte] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [tente, setTente] = useState(false);

  // one job site only: chosen already
  useEffect(() => {
    if (c.chantiers?.length === 1) setChantierId(c.chantiers[0].id);
  }, [c.chantiers]);

  const jour = lireJour(jourTexte);
  const heures = lireHeures(heuresTexte);
  const erreurs = {
    chantier: chantierId === null ? "Choisissez le chantier." : null,
    jour: messageJour(jour, aujourdHui()),
    heures: heures === undefined ? "Heures par quart d’heure, de 0,25 à 24 (ex. 7,5)." : null,
  };
  const valide = !erreurs.chantier && !erreurs.jour && !erreurs.heures;

  const changerMois = (m: string) => {
    if (m === mois) return;
    d.attendre();
    setMois(m);
  };

  const ajouter = async () => {
    setTente(true);
    if (!valide || chantierId === null || !jour || heures === undefined) return;
    const ok = await a.executer(
      "ajouter",
      () =>
        pointer(
          { chantierId, date: jour, heures, commentaire: commentaire.trim() || null },
          nouvelleCleIdempotence(),
        ),
      `${texteHeures(heures)} enregistrées : le chef de chantier les valide.`,
    );
    if (ok) {
      setHeuresTexte("");
      setCommentaire("");
      setTente(false);
      // the day entered may be in another month: show that month
      if (jour.slice(0, 7) !== mois) changerMois(jour.slice(0, 7));
    }
  };

  return {
    mois,
    pointages: d.donnees?.data ?? [],
    totaux: d.donnees?.totaux ?? null,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    moisPrecedent: () => changerMois(decalerMois(mois, -1)),
    moisSuivant: () => changerMois(decalerMois(mois, 1)),
    estMoisCourant: mois === aujourdHui().slice(0, 7),
    retour: a.retour,
    enCours: a.enCours,
    // form
    chantiers: c.chantiers,
    erreurChantiers: c.erreur,
    chantierId,
    setChantierId,
    jourTexte,
    setJourTexte,
    heuresTexte,
    setHeuresTexte,
    commentaire,
    setCommentaire,
    erreurs: tente ? erreurs : { chantier: null, jour: null, heures: null },
    ajouter,
    supprimer: (id: number) =>
      a.executer("supprimer", () => supprimerPointage(id), "Heures supprimées."),
  };
}
