import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rubriqueDeChemin } from "./chemins.ts";

describe("couleur par rubrique", () => {
  it("lit la rubrique dans l'adresse, groupes (tabs) ignorés", () => {
    assert.deepEqual(rubriqueDeChemin("/(tabs)/devis"), {
      part: "commercial",
      icone: "document-text",
    });
    assert.equal(rubriqueDeChemin("/devis/12").part, "commercial");
    assert.equal(rubriqueDeChemin("/chantiers/3/taches").part, "chantier");
    assert.equal(rubriqueDeChemin("/factures/9").part, "suivi");
    assert.equal(rubriqueDeChemin("/sav/nouveau").part, "suivi");
    assert.equal(rubriqueDeChemin("/").part, "neutre");
    assert.equal(rubriqueDeChemin("/inconnu").part, "neutre");
  });
});
