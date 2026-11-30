import { apiClient } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type {
  PageUtilisateurs,
  ResultatReinitialisation,
  Utilisateur,
} from "../models/Utilisateur";

const e = apiEndpoints.utilisateurs;

export async function listerUtilisateurs(page = 1, limit = 50): Promise<PageUtilisateurs> {
  // Sorted by last name on the API side (default order)
  const { data } = await apiClient.get<PageUtilisateurs>(e.liste, { params: { page, limit } });
  return data;
}

/** Immediate: the account's open sessions stop at their next request. */
export async function desactiverUtilisateur(id: number): Promise<Utilisateur> {
  const { data } = await apiClient.post<Utilisateur>(e.desactiver(id));
  return data;
}

export async function reactiverUtilisateur(id: number): Promise<Utilisateur> {
  const { data } = await apiClient.post<Utilisateur>(e.reactiver(id));
  return data;
}

/** New temporary password sent by email; the user must change it at the next login. */
export async function reinitialiserMotDePasse(id: number): Promise<ResultatReinitialisation> {
  const { data } = await apiClient.post<ResultatReinitialisation>(e.reinitialiser(id));
  return data;
}
