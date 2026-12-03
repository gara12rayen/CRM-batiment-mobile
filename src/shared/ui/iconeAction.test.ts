import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { iconeAction } from "./iconeAction.ts";

describe("icône des boutons", () => {
  it("choisit l'icône selon le premier mot", () => {
    assert.equal(iconeAction("Nouveau devis"), "add");
    assert.equal(iconeAction("Ajouter le client"), "add");
    assert.equal(iconeAction("Enregistrer les modifications"), "save");
    assert.equal(iconeAction("Envoyer"), "send");
    assert.equal(iconeAction("Valider"), "checkmark");
    assert.equal(iconeAction("Refuser avec un motif"), "close-circle");
    assert.equal(iconeAction("Scanner un devis signé"), "scan");
    assert.equal(iconeAction("Se déconnecter"), "log-out");
    assert.equal(iconeAction("Enregistrer une note vocale"), "mic");
  });

  it("pas d'icône quand aucun mot ne correspond", () => {
    assert.equal(iconeAction("Plus tard"), null);
    assert.equal(iconeAction(""), null);
  });
});
