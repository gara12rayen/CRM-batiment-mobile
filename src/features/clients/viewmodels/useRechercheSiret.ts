import { useEffect, useRef, useState } from "react";
import { chiffres, siretValide, type EntrepriseTrouvee } from "../models/Entreprise";
import { chercherClientParSiret } from "../services/clients.service";
import { chercherParSiret } from "../services/entreprises.service";

type Champs = { nom: string; adresse: string; tva: string };
type Remplir = { nom: (v: string) => void; adresse: (v: string) => void; tva: (v: string) => void };

export type EtatSiret =
  | "vide"
  | "saisie"
  | "recherche"
  /** A client of the company already has this SIRET: saving is blocked, « Ouvrir la fiche » */
  | "existe"
  /** Unusual check key: only a warning (the API accepts any 14 digits) */
  | "cle"
  | "trouve"
  | "introuvable"
  | "erreur";

export type ClientExistant = { id: number; nom: string };

const MSG_INTROUVABLE = "Aucune entreprise trouvée pour ce SIRET. Remplissez à la main.";

/**
 * As soon as the SIRET has 14 digits:
 * 1. looks in the company's clients: same SIRET → « existe » (saving blocked, open the record);
 * 2. otherwise looks the company up in the State directory and fills the empty fields
 *    (company name, address, VAT number). Fields already typed are kept; « Remplacer » puts the
 *    official values. An unusual check key is only a warning.
 */
export function useRechercheSiret(
  siret: string,
  actuels: Champs,
  remplir: Remplir,
  options: { excludeId?: number } = {},
) {
  const [etat, setEtat] = useState<EtatSiret>("vide");
  const [entreprise, setEntreprise] = useState<EntrepriseTrouvee | null>(null);
  const [existant, setExistant] = useState<ClientExistant | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [differents, setDifferents] = useState(false);
  const [essai, setEssai] = useState(0);
  const dernier = useRef<string | null>(null);
  const actuelsRef = useRef(actuels);
  actuelsRef.current = actuels;
  const remplirRef = useRef(remplir);
  remplirRef.current = remplir;

  const numero = chiffres(siret);
  const excludeId = options.excludeId;

  useEffect(() => {
    setExistant(null);
    if (!numero) {
      setEtat("vide");
      setMessage(null);
      return;
    }
    if (numero.length !== 14) {
      setEtat("saisie");
      setMessage(numero.length < 14 ? `${numero.length}/14 chiffres` : "Le SIRET a 14 chiffres.");
      return;
    }
    if (dernier.current === numero) return; // already looked up
    dernier.current = numero;
    let annule = false;

    void (async () => {
      setEtat("recherche");
      setMessage("Vérification du SIRET…");

      // 1. Already one of our clients?
      try {
        const deja = await chercherClientParSiret(numero, excludeId);
        if (annule) return;
        if (deja) {
          setExistant(deja);
          setEtat("existe");
          setMessage(`Ce client existe déjà : ${deja.nom}`);
          return;
        }
      } catch {
        // our API not reachable: the save will tell; keep going with the directory
      }

      // 2. Unusual key: warning only, the directory will not know it
      if (!siretValide(numero)) {
        if (annule) return;
        setEtat("cle");
        setMessage("Clé du SIRET inhabituelle : vérifiez les chiffres (vous pouvez continuer).");
        return;
      }

      // 3. State directory: fill the empty fields
      try {
        const e = await chercherParSiret(numero);
        if (annule) return;
        setEntreprise(e);
        if (!e) {
          setEtat("introuvable");
          setMessage(MSG_INTROUVABLE);
          return;
        }
        const a = actuelsRef.current;
        const r = remplirRef.current;
        const officiels = { nom: e.raisonSociale, adresse: e.adresse ?? "", tva: e.tvaIntracom };
        if (!a.nom.trim()) r.nom(officiels.nom);
        if (!a.adresse.trim() && officiels.adresse) r.adresse(officiels.adresse);
        if (!a.tva.trim()) r.tva(officiels.tva);
        setDifferents(
          (!!a.nom.trim() && a.nom.trim() !== officiels.nom) ||
            (!!a.adresse.trim() && !!officiels.adresse && a.adresse.trim() !== officiels.adresse) ||
            (!!a.tva.trim() && a.tva.trim() !== officiels.tva),
        );
        setEtat("trouve");
        setMessage(
          e.active
            ? `Trouvé : ${e.raisonSociale}`
            : `Trouvé : ${e.raisonSociale} (établissement fermé)`,
        );
      } catch (err) {
        if (annule) return;
        dernier.current = null; // allow a new try
        setEtat("erreur");
        setMessage(err instanceof Error ? err.message : "Recherche impossible.");
      }
    })();

    return () => {
      annule = true;
    };
  }, [numero, essai, excludeId]);

  /** Puts the official values in place of what was typed. */
  const remplacer = () => {
    if (!entreprise) return;
    remplir.nom(entreprise.raisonSociale);
    if (entreprise.adresse) remplir.adresse(entreprise.adresse);
    remplir.tva(entreprise.tvaIntracom);
    setDifferents(false);
  };

  /** After a network error: looks the same SIRET up again. */
  const reessayer = () => {
    dernier.current = null;
    setEssai((n) => n + 1);
  };

  return { etat, message, differents, existant, remplacer, reessayer };
}
