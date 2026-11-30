import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DUREE_MAX_SECONDES, etatDuree, mmss, positionLecture } from "./vocal.ts";

describe("notes vocales", () => {
  it("limite par défaut : 5 minutes", () => {
    assert.equal(DUREE_MAX_SECONDES, 300);
  });

  it("affiche les durées en m:ss", () => {
    assert.equal(mmss(0), "0:00");
    assert.equal(mmss(65.9), "1:05");
    assert.equal(mmss(300), "5:00");
    assert.equal(mmss(-3), "0:00");
    assert.equal(mmss(Number.NaN), "0:00");
  });

  it("calcule le temps restant, l’alerte des 30 dernières secondes et la limite", () => {
    assert.deepEqual(etatDuree(10, 300), {
      restantes: 290,
      bientot: false,
      atteinte: false,
      part: 10 / 300,
    });
    assert.deepEqual(etatDuree(275, 300), {
      restantes: 25,
      bientot: true,
      atteinte: false,
      part: 275 / 300,
    });
    assert.deepEqual(etatDuree(301, 300), { restantes: 0, bientot: true, atteinte: true, part: 1 });
  });

  it("convertit un appui sur la barre en position de lecture", () => {
    assert.equal(positionLecture(50, 200, 60), 15);
    assert.equal(positionLecture(-10, 200, 60), 0);
    assert.equal(positionLecture(250, 200, 60), 60);
    assert.equal(positionLecture(50, 0, 60), 0);
    assert.equal(positionLecture(50, 200, 0), 0);
  });
});
