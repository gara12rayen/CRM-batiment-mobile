import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { jourEnToutesLettres, salutation } from "./dates.ts";

describe("date de l'accueil", () => {
  it("écrit le jour en toutes lettres", () => {
    assert.equal(jourEnToutesLettres(new Date(2026, 11, 2)), "Mercredi 2 décembre");
    assert.equal(jourEnToutesLettres(new Date(2026, 7, 1)), "Samedi 1 août");
  });
  it("dit bonsoir après 18 h", () => {
    assert.equal(salutation(new Date(2026, 11, 2, 9)), "Bonjour");
    assert.equal(salutation(new Date(2026, 11, 2, 19)), "Bonsoir");
  });
});
