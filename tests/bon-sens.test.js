// Les tests de bon sens du simulateur, promis dans docs/contexte.md.
import test from "node:test";
import assert from "node:assert/strict";
import { BATAILLES } from "../batailles/index.js";
import { CARTES } from "../cartes/index.js";
import { PLANS } from "../ia/regles.js";
import { armees, armeesBataille, effectifReel, planterCamps } from "../moteur/armees.js";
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

test("l'histoire peut se répéter : avec les plans de l'époque, le vrai vainqueur gagne", () => {
  const vainqueurs = { marathon: "io", platees: "io", delion: "ia", mantinee: "io", leuctres: "io", trasimene: "ia", cannes: "ia" };
  for (const [cle, vrai] of Object.entries(vainqueurs)) {
    const b = BATAILLES[cle], relief = creerRelief({ ...CARTES[b.carte], gouttes: 1500 }), effets = creerEffets(relief);
    let fois = 0;
    for (let g = 0; g < 9; g++) {
      const { places, unites } = armeesBataille(b);
      if (jouer({ relief, effets, unites, places: planterCamps(relief, places), graine: g * 53 + 1, plans: { io: b.camps[0].plan, ia: b.camps[1].plan } }).fin?.vainqueur === vrai) fois++;
    }
    // Platées a surpris tout le monde : une seule fois suffit. Les autres doivent se répéter.
    assert.ok(fois >= (cle === "platees" ? 1 : 2), `${b.nom} : le vrai vainqueur gagne ${fois} fois sur 9`);
  }
});

test("les vrais effectifs sont ceux des sources", () => {
  const total = (cle) => BATAILLES[cle].camps.map(effectifReel);
  assert.deepEqual(total("cannes"), [76000, 50000]);
  assert.deepEqual(total("marathon"), [10000, 25000]);
  assert.deepEqual(total("platees"), [108200, 100000]);
  assert.deepEqual(total("leuctres")[0], 6700);
  const hoplites = BATAILLES.platees.camps[0].bataille[0].ligne.reduce((s, t) => s + t.hommes, 0);
  assert.equal(hoplites, 38700); // Hérodote 9.28-29, cité par cité
});

test("la nuit arrête une bataille où personne n'attaque", () => {
  const e = creerBataille({ unites: armees({ io: "grec", ia: "grec" }), dureeTour: 600, graine: 1 }), tenir = new Map(e.unites.map((u) => [u.id, { type: "tenir" }]));
  let t = 0;
  while (!e.fin && t++ < 20) jouerTour(e, tenir);
  assert.deepEqual([e.fin.vainqueur, e.fin.nuit], [null, true]);
});
