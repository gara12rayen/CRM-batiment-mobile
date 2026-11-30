import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actionsSav, SAV_FILTRES, type SavStatut } from "./Sav.ts";

/** Same machine as the API (sav-status.ts): status reached by each action. */
const CIBLE = {
  "prendre-en-charge": "EN_COURS",
  "attente-client": "EN_ATTENTE_CLIENT",
  resoudre: "RESOLU",
  rouvrir: "EN_COURS",
  cloturer: "CLOTURE",
} as const;

const MACHINE_API: Record<SavStatut, SavStatut[]> = {
  OUVERT: ["EN_COURS", "RESOLU", "CLOTURE"],
  EN_COURS: ["EN_ATTENTE_CLIENT", "RESOLU", "CLOTURE"],
  EN_ATTENTE_CLIENT: ["EN_COURS", "RESOLU", "CLOTURE"],
  RESOLU: ["CLOTURE", "EN_COURS"],
  CLOTURE: [],
};

describe("actionsSav", () => {
  it("ne propose que des transitions acceptées par l’API, et toutes", () => {
    for (const statut of Object.keys(MACHINE_API) as SavStatut[]) {
      const cibles = actionsSav(statut)
        .map((a) => CIBLE[a.action])
        .sort();
      assert.deepEqual(cibles, [...MACHINE_API[statut]].sort(), statut);
    }
  });

  it("n’affiche aucun bouton sur un ticket clôturé", () => {
    assert.deepEqual(actionsSav("CLOTURE"), []);
  });

  it("filtre « À traiter » = tickets ouverts, « Tous » = sans filtre", () => {
    assert.deepEqual(SAV_FILTRES.find((f) => f.cle === "ouverts")?.statuts, [
      "OUVERT",
      "EN_COURS",
      "EN_ATTENTE_CLIENT",
    ]);
    assert.deepEqual(SAV_FILTRES.find((f) => f.cle === "tous")?.statuts, []);
  });
});
