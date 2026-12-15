import { useCallback, useEffect, useState } from "react";
import { changerActivation, getUsers, reinitialiserMotDePasse } from "./users.service";
import { Utilisateur } from "./types";

export function useUsersViewModel() {
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const [recherche, setRecherche] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setUsers(await getUsers());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const liste = users.filter((u) =>
    (u.nom + u.email).toLowerCase().includes(recherche.toLowerCase())
  );

  const basculer = async (id: string, actif: boolean) => {
    try {
      setErreur("");
      const maj = await changerActivation(id, actif);
      setUsers((l) => l.map((u) => (u.id === id ? maj : u)));
      setInfo(actif ? "Compte réactivé." : "Compte désactivé.");
    } catch (e: any) {
      setInfo("");
      setErreur(e.message);
    }
  };

  const reinitialiser = async (id: string) => {
    try {
      setErreur("");
      setInfo(await reinitialiserMotDePasse(id));
    } catch (e: any) {
      setInfo("");
      setErreur(e.message);
    }
  };

  return { liste, recherche, setRecherche, isLoading, erreur, info, basculer, reinitialiser };
}