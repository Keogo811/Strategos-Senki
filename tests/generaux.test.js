import test from "node:test";
import assert from "node:assert/strict";
import { ARMEES } from "../armees/index.js";
import { doctrineDe, GENERAUX, posteDe } from "../generaux/index.js";
import { armees } from "../moteur/armees.js";
import { creerBataille } from "../moteur/bataille.js";
import { creerIa } from "../ia/regles.js";
import { MODELES } from "../moteur/unites.js";

test("chaque général a une armée, une manière, une faille, des paroles et une source", () => {
  assert.ok(Object.keys(GENERAUX).length >= 6);
  for (const [cle, g] of Object.entries(GENERAUX)) {
    assert.ok(ARMEES.includes(g.armee), cle);
    for (const t of ["bio", "maniere", "faille", "source", "titre", "dates"]) assert.ok(g[t].length > 8, `${cle} ${t}`);
    for (const t of ["debut", "avantage", "danger", "victoire", "defaite"]) assert.ok(g.paroles[t].length, `${cle} ${t}`);
    assert.ok(g.plans.length >= 3 && posteDe(cle) != null, cle);
  }
});

test("un général simulé pense d'abord à sa manière", () => {
  const etat = creerBataille({ unites: armees({ io: "rome", ia: GENERAUX.hannibal.armee }), graine: 2, dureeTour: 180 });
  const ia = creerIa({ camp: "ia", force: "rivale", graine: 3, doctrine: { ...doctrineDe("hannibal"), foi: 1 } });
  const { plan } = ia.penser(etat);
  assert.ok(GENERAUX.hannibal.plans.some((p) => p.nom === plan), plan);
});

test("les piques longues : terribles de face, faibles en désordre", async () => {
  const { force } = await import("../moteur/combat.js"), { creerUnite } = await import("../moteur/unites.js");
  const p = { ...creerUnite("a", "io", "phalangites", 0, 0, 0), cohesion: 1, fatigue: 0 }, h = { ...creerUnite("b", "ia", "hoplites", 20, 0, Math.PI), cohesion: 1, fatigue: 0 };
  assert.ok(force(p, 40, "front", {}, h) > 1.15 * force(h, 40, "front", {}, p));
  assert.ok(force({ ...p, cohesion: 0.4 }, 40, "front", {}, h) < 0.8 * force({ ...h, cohesion: 0.4 }, 40, "front", {}, p));
  assert.ok(force(p, 40, "flanc", {}, h) < force(h, 40, "flanc", {}, p));
  assert.ok(MODELES.phalangites.pointes > 3);
});
