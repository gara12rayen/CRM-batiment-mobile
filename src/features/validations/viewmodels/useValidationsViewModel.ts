import { useCallback, useState } from "react";
import { getCompteursValidations } from "@/features/admin-dashboard/services/dashboardAdmin.service";
import { useActions } from "@/shared/hooks/useActions";
import { useDonnees } from "@/shared/hooks/useDonnees";
import type { OngletValidation, PreuveSignaturePapier } from "../models/Validation";
import {
  getPreuveSignature,
  listDepensesAValider,
  listLivraisonsAVerifier,
  listSignaturesPapier,
  refuserDepense,
  refuserLivraison,
  rejeterSignaturePapier,
  validerDepense,
  validerLivraison,
  validerSignaturePapier,
} from "../services/validations.service";

/** What the refusal window applies to (one window for the 3 tabs). */
export type Refus = { onglet: OngletValidation; id: number; titre: string } | null;

export type EtatPreuve = PreuveSignaturePapier | "chargement" | "erreur";

/** Validation and refusal of each tab (same API shape: POST …/valider, POST …/refuser { motif }). */
const ACTIONS: Record<
  OngletValidation,
  {
    valider: (id: number) => Promise<void>;
    refuser: (id: number, motif: string) => Promise<void>;
    succes: string;
  }
> = {
  signatures: {
    valider: validerSignaturePapier,
    refuser: rejeterSignaturePapier,
    succes: "Signature validée : le devis est signé.",
  },
  livraisons: {
    valider: validerLivraison,
    refuser: refuserLivraison,
    succes: "Livraison et écarts acceptés.",
  },
  factures: {
    valider: validerDepense,
    refuser: refuserDepense,
    succes: "Facture fournisseur validée.",
  },
};

/**
 * 3 tabs of validations. `avecSignatures`: only the ADMIN validates paper signatures
 * (the tab is hidden for the assistante, like on the web).
 */
export function useValidationsViewModel(avecSignatures: boolean) {
  const [onglet, setOnglet] = useState<OngletValidation>(
    avecSignatures ? "signatures" : "livraisons",
  );
  const [preuves, setPreuves] = useState<Record<number, EtatPreuve>>({});
  const [refus, setRefus] = useState<Refus>(null);

  const charger = useCallback(async () => {
    const [compteurs, signatures, livraisons, factures] = await Promise.all([
      getCompteursValidations(),
      avecSignatures ? listSignaturesPapier() : Promise.resolve(null),
      listLivraisonsAVerifier(),
      listDepensesAValider(),
    ]);
    return {
      compteurs,
      signatures: signatures?.data ?? [],
      livraisons: livraisons.data,
      factures: factures.data,
    };
  }, [avecSignatures]);
  const d = useDonnees(charger, "Impossible de charger les validations.");
  const a = useActions(d.recharger);

  /** Scan proof of a paper signature, loaded when asked (once; again after an error). */
  const chargerPreuve = async (devisId: number) => {
    const deja = preuves[devisId];
    if (deja && deja !== "erreur") return;
    setPreuves((p) => ({ ...p, [devisId]: "chargement" }));
    try {
      const preuve = await getPreuveSignature(devisId);
      setPreuves((p) => ({ ...p, [devisId]: preuve }));
    } catch {
      setPreuves((p) => ({ ...p, [devisId]: "erreur" }));
    }
  };

  const confirmerRefus = async (motif: string) => {
    if (!refus) return;
    const { onglet: o, id } = refus;
    const ok = await a.executer(
      `r-${id}`,
      () => ACTIONS[o].refuser(id, motif),
      "Refus enregistré : l’auteur est prévenu.",
    );
    if (ok) setRefus(null);
  };

  return {
    onglet,
    choisirOnglet: setOnglet,
    compteurs: d.donnees?.compteurs ?? null,
    signatures: d.donnees?.signatures ?? [],
    livraisons: d.donnees?.livraisons ?? [],
    factures: d.donnees?.factures ?? [],
    preuves,
    chargerPreuve,
    chargement: d.chargement,
    rafraichissement: d.rafraichissement,
    erreur: d.erreur,
    actualiser: d.actualiser,
    retour: a.retour,
    enCours: a.enCours,
    refus,
    ouvrirRefus: setRefus,
    fermerRefus: () => setRefus(null),
    confirmerRefus,
    valider: (o: OngletValidation, id: number) =>
      a.executer(`v-${id}`, () => ACTIONS[o].valider(id), ACTIONS[o].succes),
  };
}
