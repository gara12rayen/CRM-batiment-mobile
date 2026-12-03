import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { taille, tailleProche } from "./taille.ts";

describe("échelle de texte", () => {
  it("range chaque ancienne taille sur la taille la plus proche", () => {
    assert.equal(tailleProche(11), "legende");
    assert.equal(tailleProche(13), "petit");
    assert.equal(tailleProche(15), "corps");
    assert.equal(tailleProche(17), "sousTitre");
    assert.equal(tailleProche(19), "sousTitre");
    assert.equal(tailleProche(20), "titre");
    assert.equal(tailleProche(26), "grand");
    assert.equal(tailleProche(40), "chiffre");
  });

  it("garde les tailles de l'échelle telles quelles", () => {
    for (const [nom, px] of Object.entries(taille)) assert.equal(tailleProche(px), nom);
  });

  it("monte du plus petit au plus grand", () => {
    const v = Object.values(taille);
    assert.deepEqual(
      [...v].sort((a, b) => a - b),
      v,
    );
  });
});
