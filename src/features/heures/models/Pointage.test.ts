import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decalerMois, libelleMois, lireHeures, messageJour, texteHeures } from "./Pointage.ts";

describe("heures (pointages)", () => {
  it("lit les heures par quart d’heure", () => {
    assert.equal(lireHeures("7,5"), 7.5);
    assert.equal(lireHeures("8"), 8);
    assert.equal(lireHeures("0.25"), 0.25);
    assert.equal(lireHeures("7,3"), undefined);
    assert.equal(lireHeures("0"), undefined);
    assert.equal(lireHeures("25"), undefined);
    assert.equal(lireHeures(""), undefined);
    assert.equal(lireHeures("abc"), undefined);
  });

  it("refuse un jour à venir ou trop ancien", () => {
    assert.equal(messageJour("2026-11-30", "2026-11-30"), null);
    assert.equal(messageJour("2026-12-01", "2026-11-30"), "On ne pointe pas un jour à venir.");
    assert.equal(messageJour("2026-10-01", "2026-11-30"), null);
    assert.match(messageJour("2026-09-30", "2026-11-30") ?? "", /60 derniers jours/);
    assert.equal(messageJour(undefined, "2026-11-30"), "Date invalide (JJ/MM/AAAA).");
    assert.equal(messageJour(null, "2026-11-30"), "Indiquez le jour travaillé.");
  });

  it("change de mois et l’affiche", () => {
    assert.equal(decalerMois("2026-12", 1), "2027-01");
    assert.equal(decalerMois("2026-01", -1), "2025-12");
    assert.equal(libelleMois("2026-11"), "novembre 2026");
    assert.equal(texteHeures(7.5), "7,5 h");
  });
});
