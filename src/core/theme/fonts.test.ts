import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { familleDe, POLICES } from "./fonts.ts";

describe("police BATILIA", () => {
  it("choisit le fichier selon le poids", () => {
    assert.equal(familleDe(undefined), POLICES.regular);
    assert.equal(familleDe("normal"), POLICES.regular);
    assert.equal(familleDe("400"), POLICES.regular);
    assert.equal(familleDe("500"), POLICES.medium);
    assert.equal(familleDe("600"), POLICES.semibold);
    assert.equal(familleDe("bold"), POLICES.bold);
    assert.equal(familleDe(700), POLICES.bold);
    assert.equal(familleDe("800"), POLICES.extrabold);
    assert.equal(familleDe("900"), POLICES.extrabold);
    assert.equal(familleDe("abc"), POLICES.regular);
  });
});
