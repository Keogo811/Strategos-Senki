// Les tests de bon sens du simulateur, promis dans docs/contexte.md.
import test from "node:test";
import assert from "node:assert/strict";
import { BATAILLES } from "../batailles/index.js";
import { CARTES } from "../cartes/index.js";
import { PLANS } from "../ia/regles.js";
import { armees, armeesBataille, planterCamps } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { pression } from "../moteur/combat.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { creerUnite } from "../moteur/unites.js";
import { jouer, pertes } from "../outils/equilibrer.js";

test("deux armées identiques : aucun côté n'est avantagé", () => {
  let io = 0, finies = 0;
  // Les deux camps suivent le même plan : seul le côté change.
  for (let g = 0; g < 36; g++) { const e = jouer({ relief: null, effets: null, places: undefined, unites: armees({ io: "rome", ia: "rome" }), graine: g * 101 + 7, pareils: PLANS[[0, 1, 3][g % 3]] }); if (e.fin?.vainqueur) { finies++; io += e.fin.vainqueur === "io"; } }
  assert.ok(finies >= 24, `${finies} batailles finies`);
  assert.ok(io / finies > 0.25 && io / finies < 0.75, `Io gagne ${io} fois sur ${finies}`);
});

test("trop serrés : des amis devant et derrière, et l'ennemi sur le côté", () => {
  const ligne = (id, x, y = 500) => creerUnite(id, "io", "hastati", x, y, 0), a = ligne("a", 300), devant = ligne("b", 312), derriere = ligne("c", 288), voisin = ligne("d", 300, 594);
  assert.equal(pression(a, [a, voisin]), 0, "un voisin de rang ne serre pas");
  assert.equal(pression(a, [a, derriere]), 0, "un appui dans le dos ne serre pas");
  assert.equal(pression(a, [a, devant, derriere]), 0.5);
  a.engage = { cote: "flanc" };
  assert.equal(pression(a, [a, devant, derriere]), 1);
});

test("Cannes : l'encerclement est possible, sans règle spéciale pour Cannes", () => {
  const b = BATAILLES.cannes, relief = creerRelief({ ...CARTES.cannes, gouttes: 1500 }), effets = creerEffets(relief);
  let hannibal = 0, meilleure = 0;
  for (let g = 0; g < 10; g++) {
    const { places, unites } = armeesBataille(b), e = jouer({ relief, effets, unites, places: planterCamps(relief, places), graine: g * 53 + 1, pareils: PLANS[0] });
    if (e.fin?.vainqueur !== "ia") continue;
    hannibal++; meilleure = Math.max(meilleure, pertes(e, "io") - pertes(e, "ia"));
  }
  assert.ok(hannibal >= 2, `Hannibal gagne ${hannibal} fois sur 10`);
  assert.ok(meilleure > 0.05, `écart de pertes ${meilleure.toFixed(2)}`);
});

test("la nuit arrête une bataille où personne n'attaque", () => {
  const e = creerBataille({ unites: armees({ io: "grec", ia: "grec" }), dureeTour: 600, graine: 1 }), tenir = new Map(e.unites.map((u) => [u.id, { type: "tenir" }]));
  let t = 0;
  while (!e.fin && t++ < 20) jouerTour(e, tenir);
  assert.deepEqual([e.fin.vainqueur, e.fin.nuit], [null, true]);
});
