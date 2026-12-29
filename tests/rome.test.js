import test from "node:test";
import assert from "node:assert/strict";
import { ROME } from "../armees/rome.js";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";

const compte = (modele) => ROME.bataille.filter((b) => b.modele === modele).length * ROME.modeles[modele].hommes;

test("la légion a les effectifs que donne Polybe", () => {
  assert.deepEqual([compte("velites"), compte("hastati"), compte("principes"), compte("triarii"), compte("equites")], [1200, 1200, 1200, 600, 300]);
});

test("la relève : les hastati usés passent derrière, les principes prennent leur place", () => {
  const h = creerUnite("h", "io", "hastati", 700, 500, 0), p = creerUnite("p", "io", "principes", 638, 505, 0), e = creerUnite("e", "ia", "hoplites", 710, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [h, p, e], grade: 3 });
  h.moral = 0.56; h.rupture = 0.2;
  h.consignes = [{ si: "courage", alors: "relever", faite: false }];
  p.consignes = [{ si: "releve", alors: "soutenir", faite: false }];
  const faits = [];
  for (let i = 0; i < 2; i++) faits.push(...jouerTour(etat, i ? new Map() : new Map([["e", { type: "charger", cible: "h" }]])).evenements);
  assert.ok(faits.some((f) => f.type === "releve" && f.id === "h"));
  assert.equal(h.fuite, false, "les hastati ne fuient pas : ils se retirent");
  assert.ok(h.x < p.x, "ils sont passés derrière");
  assert.equal(p.engage?.contre, "e", "les principes tiennent la ligne");
});

test("les hoplites, eux, ne savent pas se relever", async () => {
  const { possibles, ACTIONS } = await import("../moteur/consignes.js");
  assert.ok(possibles(ACTIONS, h("hastati")).some(([k]) => k === "relever"));
  assert.ok(!possibles(ACTIONS, h("hoplites")).some(([k]) => k === "relever"));
  function h(m) { return creerUnite("x", "io", m, 0, 0, 0); }
});
