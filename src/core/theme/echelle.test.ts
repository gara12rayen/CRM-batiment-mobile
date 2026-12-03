import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { aLEchelle, facteurEchelle } from "./echelle.ts";

describe("tailles selon l'écran", () => {
  it("garde la taille de la maquette sur un écran de 390 px", () => {
    assert.equal(facteurEchelle(390), 1);
    assert.equal(aLEchelle(16, facteurEchelle(390)), 16);
  });
  it("réduit sur un petit écran, sans descendre sous 90 %", () => {
    assert.equal(facteurEchelle(360), 360 / 390);
    assert.equal(facteurEchelle(320), 0.9);
    assert.equal(aLEchelle(16, 0.9), 14.5);
  });
  it("agrandit sur un grand écran, sans dépasser 115 %", () => {
    assert.equal(facteurEchelle(430), 430 / 390);
    assert.equal(facteurEchelle(800), 1.15);
  });
  it("valeur sûre si la largeur est inconnue", () => {
    assert.equal(facteurEchelle(0), 1);
  });
});
