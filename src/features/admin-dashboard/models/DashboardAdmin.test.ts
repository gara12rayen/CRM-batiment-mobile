import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estDuMois, estIndicateur, joursDeRetard } from "./DashboardAdmin.ts";

describe("tableau de bord admin", () => {
  const maintenant = new Date(2026, 10, 30, 10, 0);

  it("reconnaît les 5 indicateurs et rien d’autre", () => {
    for (const k of ["ca", "conversion", "factures", "chantiers", "commandes"])
      assert.equal(estIndicateur(k), true);
    for (const k of ["", "toString", "CA", null, 3]) assert.equal(estIndicateur(k), false);
  });

  it("estDuMois : même mois et même année, en heure locale", () => {
    assert.equal(estDuMois(new Date(2026, 10, 1, 0, 5).toISOString(), maintenant), true);
    assert.equal(estDuMois(new Date(2026, 9, 31, 23, 0).toISOString(), maintenant), false);
    assert.equal(estDuMois(new Date(2025, 10, 15).toISOString(), maintenant), false);
    assert.equal(estDuMois(null, maintenant), false);
    assert.equal(estDuMois("pas une date", maintenant), false);
  });

  it("joursDeRetard : positif si échu, 0 le jour même, négatif avant", () => {
    assert.equal(joursDeRetard(new Date(2026, 10, 18).toISOString(), maintenant), 12);
    assert.equal(joursDeRetard(new Date(2026, 10, 30, 23, 0).toISOString(), maintenant), 0);
    assert.equal(joursDeRetard(new Date(2026, 11, 5).toISOString(), maintenant), -5);
    assert.equal(joursDeRetard(null, maintenant), null);
  });
});
