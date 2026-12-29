import test from "node:test";
import assert from "node:assert/strict";
import { ECOLE } from "../batailles/ecole.js";
import { CARTES } from "../cartes/index.js";
import { LECONS } from "../jeu/ecole.js";
import { partir } from "../jeu/messagers.js";
import { REGLES_DU_JEU } from "../jeu/manuel.js";
import { armeesBataille } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { GENERAL } from "../moteur/general.js";
import { delaiOrdre, GRADES } from "../moteur/grades.js";
import { creerRelief } from "../moteur/relief.js";

const nouvelle = () => {
  const { unites, places } = armeesBataille(ECOLE, 0);
  return creerBataille({ relief: creerRelief(CARTES[ECOLE.carte]), unites, places, grade: ECOLE.grade, brouillard: false, graine: 5 });
};
const u = (e, id) => e.unites.find((v) => v.id === id);

test("les étapes de la leçon se suivent, et chacune a une fin", () => {
  const rang = ([phase, tour]) => (phase === "deploiement" ? -1 : tour * 2 - (phase === "film" ? 1 : 0));
  let avant = -1;
  for (const [i, l] of LECONS.entries()) {
    const r = rang(l.quand);
    assert.ok(r >= avant, `étape ${i} dans l'ordre`);
    avant = r;
    // Une étape de film n'a pas de bouton : elle s'arrête avec le film.
    if (l.quand[0] === "film") assert.ok(l.fait, `étape ${i} finit seule`);
  }
  assert.ok(LECONS.length <= 18, "courte");
});

test("le premier tour de la leçon mène la cavalerie loin du général : l'attente se voit", () => {
  const e = nouvelle(), c = u(e, "io-c1"), s = u(e, "ia-s1");
  assert.equal(delaiOrdre(e, c), 0, "le plan de départ est connu de tous");
  jouerTour(e, new Map([[c.id, { type: "charger", etape: 0, cible: s.id, vue: [s.x, s.y] }]]));
  assert.ok(s.fuite || s.perdue, "les frondeurs isolés s'enfuient");
  assert.ok(!c.fuite && !c.engage, "la cavalerie est libre");
  assert.ok(delaiOrdre(e, c) > 55, `${Math.round(delaiOrdre(e, c))} s d'attente`);
});

test("un messager part pour chaque ordre nouveau, sauf avant le premier tour", () => {
  const e = nouvelle(), ordres = new Map([["io-c1", { type: "charger" }], ["io-h2", { type: "tenir" }], ["io-h1", null]]), delai = (v) => delaiOrdre(e, v);
  assert.deepEqual(partir(e, "io", ordres, delai), []);
  jouerTour(e, new Map());
  const [m, ...reste] = partir(e, "io", ordres, delai);
  assert.equal(m.id, "io-c1");
  assert.equal(reste.length, 0, "ni pour le général lui-même, ni pour un ordre effacé");
  assert.ok(m.route > 0 && m.route < m.total, "il galope, puis la troupe se met en marche");
});

test("les règles expliquées au joueur disent ce que fait le moteur", () => {
  const texte = REGLES_DU_JEU();
  assert.match(texte, new RegExp(`${GENERAL.lieutenant} secondes de plus`));
  assert.equal(GENERAL.peur, 0.5, "« deux fois moins vite »");
  assert.deepEqual([Math.min(...GRADES.map((g) => g.duree)), Math.max(...GRADES.map((g) => g.duree))], [120, 300], "« deux à cinq minutes »");
});
