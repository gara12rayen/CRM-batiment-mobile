import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isTokenExpired } from "./jwt.ts";

const b64url = (o: object) =>
  Buffer.from(JSON.stringify(o))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const jeton = (exp: unknown) => `${b64url({ alg: "HS256" })}.${b64url({ sub: 1, exp })}.signature`;

describe("isTokenExpired", () => {
  const maintenant = 1_800_000_000_000;
  const sec = maintenant / 1000;

  it("jeton valide : pas expiré", () => {
    assert.equal(isTokenExpired(jeton(sec + 3600), 0, maintenant), false);
  });

  it("jeton expiré", () => {
    assert.equal(isTokenExpired(jeton(sec - 1), 0, maintenant), true);
  });

  it("expire dans moins de la marge : à renouveler avant l’envoi", () => {
    assert.equal(isTokenExpired(jeton(sec + 30), 60, maintenant), true);
    assert.equal(isTokenExpired(jeton(sec + 120), 60, maintenant), false);
  });

  it("jeton illisible ou sans date : considéré comme expiré", () => {
    assert.equal(isTokenExpired("pas-un-jwt", 0, maintenant), true);
    assert.equal(isTokenExpired(jeton("demain"), 0, maintenant), true);
    assert.equal(isTokenExpired("a.%%%.b", 0, maintenant), true);
  });

  it("charge utile sans remplissage base64 (cas réel des JWT)", () => {
    for (let n = 0; n < 4; n += 1) {
      const t = `${b64url({ alg: "HS256" })}.${b64url({ sub: 1, exp: sec + 3600, x: "a".repeat(n) })}.s`;
      assert.equal(isTokenExpired(t, 0, maintenant), false);
    }
  });
});
