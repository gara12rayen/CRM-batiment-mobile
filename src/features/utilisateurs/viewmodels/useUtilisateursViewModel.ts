import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ApiError } from "@/core/api/api-client";
import type { Retour } from "@/shared/hooks/useActions";
import { confirmer, informer } from "@/shared/utils/dialogues";
import { nomComplet, type Utilisateur } from "../models/Utilisateur";
import {
  desactiverUtilisateur,
  listerUtilisateurs,
  reactiverUtilisateur,
  reinitialiserMotDePasse,
} from "../services/utilisateurs.service";


const PAR_PAGE = 50;

const messageErreur = (e: unknown, defaut: string) => {
  if (e instanceof ApiError) {
    if (e.status === 0) return "Pas de connexion au serveur. Réessayez.";
    if (e.status === 403) return "Action réservée à l’administrateur.";
    return e.message || defaut;
  }
  return defaut;
};

/** Account list + deactivate / reactivate / reset password, each one confirmed. */
export function useUtilisateursViewModel() {
  const [items, setItems] = useState<Utilisateur[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);
  const [suite, setSuite] = useState(false);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [retour, setRetour] = useState<Retour | null>(null);
  /** Account being changed (its buttons are disabled meanwhile) */
  const [enCours, setEnCours] = useState<number | null>(null);

  const charger = useCallback(async () => {
    setErreurChargement(null);
    try {
      const res = await listerUtilisateurs(1, PAR_PAGE);
      setItems(res.data);
      setPage(1);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch (e) {
      setErreurChargement(messageErreur(e, "Impossible de charger les comptes."));
    } finally {
      setChargement(false);
      setRafraichissement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger]),
  );

  const actualiser = () => {
    setRafraichissement(true);
    void charger();
  };

  const chargerSuite = async () => {
    if (suite || chargement || page >= totalPages) return;
    setSuite(true);
    try {
      const res = await listerUtilisateurs(page + 1, PAR_PAGE);
      setItems((prev) => {
        const connus = new Set(prev.map((u) => u.id));
        return [...prev, ...res.data.filter((u) => !connus.has(u.id))];
      });
      setPage(res.meta.page);
      setTotalPages(res.meta.totalPages);
    } catch (e) {
      setRetour({ type: "erreur", texte: messageErreur(e, "Impossible de charger la suite.") });
    } finally {
      setSuite(false);
    }
  };

  const remplacer = (u: Utilisateur) =>
    setItems((prev) => prev.map((x) => (x.id === u.id ? { ...x, ...u } : x)));

  const executer = async (u: Utilisateur, action: () => Promise<void>, erreur: string) => {
    setEnCours(u.id);
    setRetour(null);
    try {
      await action();
    } catch (e) {
      setRetour({ type: "erreur", texte: messageErreur(e, erreur) });
    } finally {
      setEnCours(null);
    }
  };

  const desactiver = (u: Utilisateur) =>
    confirmer({
      titre: "Désactiver ce compte ?",
      message: `${nomComplet(u)} (${u.email}) ne pourra plus se connecter. Ses sessions ouvertes s’arrêtent tout de suite. Ses devis, chantiers et historiques sont conservés.`,
      libelle: "Désactiver",
      danger: true,
      onConfirmer: () =>
        void executer(
          u,
          async () => {
            remplacer(await desactiverUtilisateur(u.id));
            setRetour({ type: "succes", texte: `Le compte de ${nomComplet(u)} est désactivé.` });
          },
          "Le compte n’a pas pu être désactivé.",
        ),
    });

  const reactiver = (u: Utilisateur) =>
    confirmer({
      titre: "Réactiver ce compte ?",
      message: `${nomComplet(u)} pourra de nouveau se connecter.`,
      libelle: "Réactiver",
      onConfirmer: () =>
        void executer(
          u,
          async () => {
            remplacer(await reactiverUtilisateur(u.id));
            setRetour({ type: "succes", texte: `Le compte de ${nomComplet(u)} est réactivé.` });
          },
          "Le compte n’a pas pu être réactivé.",
        ),
    });

  const reinitialiser = (u: Utilisateur) =>
    confirmer({
      titre: "Réinitialiser le mot de passe ?",
      message: `Un mot de passe temporaire sera envoyé par email à ${u.email}. ${nomComplet(u)} devra le changer à sa prochaine connexion, et ses sessions ouvertes seront fermées.`,
      libelle: "Réinitialiser",
      danger: true,
      onConfirmer: () =>
        void executer(
          u,
          async () => {
            const res = await reinitialiserMotDePasse(u.id);
            remplacer({ ...u, mustChangePassword: true });
            if (res.emailSent) {
              setRetour({
                type: "succes",
                texte: `Mot de passe réinitialisé. ${nomComplet(u)} a reçu un email avec son mot de passe temporaire.`,
              });
            } else {
              setRetour({
                type: "erreur",
                texte: `Mot de passe réinitialisé, mais l’email n’a pas pu partir. Réessayez plus tard ou prévenez ${nomComplet(u)}.`,
              });
            }
            // Outside production only, the API gives the temporary password (tests)
            if (res.temporaryPassword) {
              informer("Mot de passe temporaire (test)", res.temporaryPassword);
            }
          },
          "Le mot de passe n’a pas pu être réinitialisé.",
        ),
    });

  return {
    items,
    total,
    chargement,
    rafraichissement,
    suite,
    erreurChargement,
    retour,
    effacerRetour: () => setRetour(null),
    enCours,
    actualiser,
    chargerSuite,
    desactiver,
    reactiver,
    reinitialiser,
  };
}
