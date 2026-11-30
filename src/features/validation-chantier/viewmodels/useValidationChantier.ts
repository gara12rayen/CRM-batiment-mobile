import { useCallback } from "react";
import {
  listPhotos,
  listRapports,
  masquerPhotos,
  renvoyerRapport,
  validerPhotos,
  validerRapport,
} from "@/features/photos-rapports/services/photosRapports.service";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import { useSelection } from "@/shared/hooks/useSelection";

/** Photos and reports of ONE job site waiting for the chef (the API has no list across sites). */
export function useValidationChantier(chantierId: number) {
  const charger = useCallback(async () => {
    const [photos, rapports] = await Promise.all([
      listPhotos(chantierId, "EN_ATTENTE"),
      listRapports(chantierId),
    ]);
    return { photos: photos.data, rapports: rapports.filter((r) => r.statut === "SOUMIS") };
  }, [chantierId]);
  const d = useDonnees(charger, "Impossible de charger ce chantier.");
  const selection = useSelection();
  const a = useActions(async () => {
    selection.vider();
    await d.recharger();
  });

  return {
    photos: d.donnees?.photos ?? [],
    rapports: d.donnees?.rapports ?? [],
    selection,
    chargement: d.chargement,
    erreur: d.erreur,
    retour: a.retour,
    enCours: a.enCours,
    validerPhotos: () =>
      a.executer(
        "photos/valider",
        () => validerPhotos(chantierId, selection.ids),
        `${selection.nombre} photo(s) validée(s) : visibles par le client.`,
      ),
    masquerPhotos: (motif: string) =>
      a.executer(
        "photos/masquer",
        () => masquerPhotos(chantierId, selection.ids, motif),
        `${selection.nombre} photo(s) non retenue(s) : le sous-traitant voit le motif.`,
      ),
    validerRapport: (id: number) =>
      a.executer(
        `rapport-${id}`,
        () => validerRapport(id),
        "Rapport validé : l’avancement de la tâche est mis à jour.",
      ),
    renvoyerRapport: (id: number, commentaire: string) =>
      a.executer(
        `rapport-${id}`,
        () => renvoyerRapport(id, commentaire),
        "Rapport renvoyé au sous-traitant.",
      ),
  };
}
