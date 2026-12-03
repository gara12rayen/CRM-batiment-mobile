import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  annoncer,
  annonceCourante,
  dureeLecture,
  ecouterAnnonces,
  retirerAnnonce,
} from "./annonce.ts";

describe("confirmation en bas", () => {
  it("prévient l'écran et remplace le message précédent", () => {
    const vus: (string | null)[] = [];
    const stop = ecouterAnnonces((a) => vus.push(a?.texte ?? null));
    annoncer("Devis envoyé");
    annoncer("Client créé");
    stop();
    annoncer("Plus écouté");
    assert.deepEqual(vus, ["Devis envoyé", "Client créé"]);
  });

  it("n'efface pas un message plus récent", () => {
    const ancien = annoncer("Premier");
    const recent = annoncer("Second", "info");
    retirerAnnonce(ancien.id);
    assert.equal(annonceCourante()?.id, recent.id);
    retirerAnnonce(recent.id);
    assert.equal(annonceCourante(), null);
  });

  it("laisse plus de temps aux messages longs, 6 s au plus", () => {
    assert.equal(dureeLecture("Devis envoyé"), 2500);
    assert.ok(dureeLecture("x".repeat(80)) > 2500);
    assert.equal(dureeLecture("x".repeat(500)), 6000);
  });
});
