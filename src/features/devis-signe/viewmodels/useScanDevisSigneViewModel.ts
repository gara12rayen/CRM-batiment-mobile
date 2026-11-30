import { useEffect, useState } from "react";
import { getErrorMessage } from "@/core/api/api-client";
import type { QrBatiflow } from "@/shared/qr/qrBatiflow";
import { useEnvoiScan } from "@/shared/scan/useEnvoiScan";
import { peutDeposerScan, type DevisResume, type EtapeScan } from "../models/DevisSigne";
import {
  deposerScanSigne,
  getDevisResume,
  rechercherDevisSignables,
  verifierQr,
} from "../services/devisSigne.service";

/** Message when the quote cannot receive a paper signature (same rule as the API). */
const motifStatut = (d: DevisResume) =>
  d.statut === "SIGNE"
    ? `${d.reference} est déjà signé.`
    : d.statut === "BROUILLON" || d.statut === "REVISE"
      ? `${d.reference} n’a pas encore été envoyé au client.`
      : `${d.reference} ne peut plus être signé (statut : ${d.statut.toLowerCase()}).`;

/**
 * Quote signed on paper (partie 1 QR + scan, partie 4 « scan de devis signé »):
 * 1. QR of the quote (or manual choice) — checked by the API (code, current version)
 * 2. one photo per page → one PDF
 * 3. upload with the place → SIGNE_PAPIER, the admin validates it.
 * `devisId`: opened from a quote, the QR step is skipped.
 */
export function useScanDevisSigneViewModel(devisId?: number) {
  const envoiScan = useEnvoiScan();
  const [etape, setEtape] = useState<EtapeScan>(devisId ? "pages" : "qr");
  const [devis, setDevis] = useState<DevisResume | null>(null);
  const [messageQr, setMessageQr] = useState<string | null>(null);
  const [verification, setVerification] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState<DevisResume[]>([]);
  const [rechercheEnCours, setRechercheEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Opened from a quote: load it (and refuse at once if it cannot be signed)
  useEffect(() => {
    if (!devisId) return;
    let vivant = true;
    getDevisResume(devisId)
      .then((d) => {
        if (!vivant) return;
        setDevis(d);
        if (!peutDeposerScan(d.statut)) setErreur(motifStatut(d));
      })
      .catch((e) => vivant && setErreur(getErrorMessage(e, "Devis introuvable.")));
    return () => {
      vivant = false;
    };
  }, [devisId]);

  const choisir = (d: DevisResume) => {
    if (!peutDeposerScan(d.statut)) {
      setErreur(motifStatut(d));
      return;
    }
    setErreur(null);
    setDevis(d);
    setEtape("pages");
  };

  const qrLu = async (qr: QrBatiflow) => {
    setVerification(true);
    setMessageQr(null);
    try {
      const v = await verifierQr(qr.contenu);
      if (!v.valide || !v.devis) {
        setMessageQr(v.message);
        return;
      }
      if (!peutDeposerScan(v.devis.statut)) {
        setMessageQr(motifStatut(v.devis));
        return;
      }
      choisir(v.devis);
    } catch (e) {
      setMessageQr(getErrorMessage(e, "Vérification impossible. Vérifiez votre connexion."));
    } finally {
      setVerification(false);
    }
  };

  // Manual choice: search 400 ms after the last key
  useEffect(() => {
    if (etape !== "choix") return;
    let vivant = true;
    const t = setTimeout(() => {
      setRechercheEnCours(true);
      rechercherDevisSignables(recherche)
        .then((p) => vivant && setResultats(p.data))
        .catch((e) => vivant && setErreur(getErrorMessage(e, "Recherche impossible.")))
        .finally(() => vivant && setRechercheEnCours(false));
    }, 400);
    return () => {
      vivant = false;
      clearTimeout(t);
    };
  }, [etape, recherche]);

  const envoyer = async () => {
    if (!devis || !peutDeposerScan(devis.statut)) return;
    const ok = await envoiScan.envoyer(`${devis.reference}-signe`, (pdf, position, cle) =>
      deposerScanSigne(devis.id, pdf, position, cle).then(() => true),
    );
    if (ok) setEtape("fini");
  };

  return {
    etape,
    devis,
    /** The quote can receive a paper signature (else the upload button stays disabled) */
    signable: !!devis && peutDeposerScan(devis.statut),
    envoiScan,
    messageQr,
    verification,
    recherche,
    setRecherche,
    resultats,
    rechercheEnCours,
    erreur,
    qrLu: (qr: QrBatiflow) => void qrLu(qr),
    allerAuChoix: () => {
      setErreur(null);
      setEtape("choix");
    },
    retourQr: () => {
      setErreur(null);
      setMessageQr(null);
      setEtape("qr");
    },
    choisir,
    envoyer,
    recommencer: () => {
      envoiScan.vider();
      setErreur(null);
      if (!devisId) {
        setDevis(null);
        setEtape("qr");
      } else {
        setEtape("pages");
      }
    },
  };
}
