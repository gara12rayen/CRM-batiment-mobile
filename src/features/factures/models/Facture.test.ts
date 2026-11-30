import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estEnRetard, FILTRES_FACTURES, titreFacture } from "./Facture.ts";

describe("factures", () => {
  it("titre : numéro une fois émise, « brouillon » avant", () => {
    assert.equal(
      titreFacture({ reference: "FAC-2026-0012", typeFacture: "FINALE", numeroSituation: null }),
      "FAC-2026-0012 · Facture",
    );
    assert.equal(
      titreFacture({ reference: null, typeFacture: "ACOMPTE", numeroSituation: null }),
      "Acompte (brouillon)",
    );
    assert.equal(
      titreFacture({ reference: "FAC-2026-0013", typeFacture: "SITUATION", numeroSituation: 2 }),
      "FAC-2026-0013 · Situation n° 2",
    );
  });

  it("en retard : à encaisser, échéance passée, pas un avoir", () => {
    assert.equal(estEnRetard({ statut: "ENVOYEE", typeFacture: "FINALE" }, 3), true);
    assert.equal(estEnRetard({ statut: "ENVOYEE", typeFacture: "FINALE" }, 0), false);
    assert.equal(estEnRetard({ statut: "ENVOYEE", typeFacture: "FINALE" }, null), false);
    assert.equal(estEnRetard({ statut: "PAYEE", typeFacture: "FINALE" }, 10), false);
    assert.equal(estEnRetard({ statut: "ENVOYEE", typeFacture: "AVOIR" }, 10), false);
  });

  it("filtres : « Toutes » sans statut", () => {
    assert.deepEqual(FILTRES_FACTURES.find((f) => f.cle === "toutes")?.statuts, []);
    assert.deepEqual(FILTRES_FACTURES[0].statuts, ["ENVOYEE"]);
  });
});
