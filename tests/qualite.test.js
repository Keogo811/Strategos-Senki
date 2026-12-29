import test from "node:test";
import assert from "node:assert/strict";
import { armees, profil } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { delaiOrdre } from "../moteur/grades.js";
import { experienceGagnee, MATERIELS, NIVEAUX, niveauDe, relever } from "../moteur/qualite.js";
import { creerUnite, fiche } from "../moteur/unites.js";

/** Un choc de face. Renvoie les deux troupes et la durée, en tours. */
function choc(plusA, plusB, graine) {
  const a = creerUnite("a", "io", "hastati", 380, 500, 0, null, plusA), b = creerUnite("b", "ia", "hastati", 425, 500, Math.PI, null, plusB);
  const etat = creerBataille({ unites: [a, b], dureeTour: 60, graine });
  const ordres = new Map([["a", { type: "charger", cible: "b" }], ["b", { type: "charger", cible: "a" }]]);
  let t = 0;
  while (!a.fuite && !b.fuite && t < 80) jouerTour(etat, t++ ? new Map() : ordres);
  return { a, b, t };
}
const victoires = (plusA, plusB, n = 24) => { let v = 0; for (let g = 1; g <= n; g++) { const r = choc(plusA, plusB, g * 13); v += r.b.fuite && !r.a.fuite ? 1 : 0; } return v / n; };

test("les seuils montent, et le niveau se lit dans les points", () => {
  assert.deepEqual(NIVEAUX.map((n) => niveauDe(n.seuil)), [0, 1, 2, 3, 4]);
  assert.equal(niveauDe(249), 1);
  for (let i = 1; i < NIVEAUX.length; i++) assert.ok(NIVEAUX[i].seuil > NIVEAUX[i - 1].seuil && NIVEAUX[i].peur < NIVEAUX[i - 1].peur);
});

test("la même troupe vaut plus quand elle a vécu, ou quand elle est mieux armée", () => {
  assert.ok(victoires({ niveau: 3 }, {}) > 0.7, "vétérans");
  assert.ok(victoires({ niveau: 0 }, {}) < 0.3, "recrues");
  assert.ok(victoires({ materiel: 3 }, {}) > 0.6, "matériel");
  const egal = victoires({}, {}, 40);
  assert.ok(egal > 0.25 && egal < 0.75, `égalité : ${egal}`);
});

test("une armure de maître protège, mais fatigue plus", () => {
  const f = (materiel) => fiche(creerUnite("x", "io", "hoplites", 0, 0, 0, null, { materiel }));
  assert.ok(f(3).protection > f(1).protection && f(3).essoufflement > f(1).essoufflement);
  assert.equal(MATERIELS.length, 4);
});

test("les vétérans comprennent un ordre plus vite", () => {
  const u = creerUnite("u", "io", "hoplites", 300, 300, 0, null, { niveau: 3 }), v = creerUnite("v", "io", "hoplites", 300, 300, 0, null, { niveau: 0 });
  const chef = creerUnite("c", "io", "hoplites", 300, 400, 0); chef.general = true;
  const etat = creerBataille({ unites: [u, v, chef], grade: 1 });
  etat.tour = 1;
  assert.ok(delaiOrdre(etat, u) < delaiOrdre(etat, v) - 10);
});

test("on apprend en tuant, en durant, en tenant ; moins si l'on fuit", () => {
  const { a, b } = choc({}, {}, 5), [gagnant, perdant] = a.fuite ? [b, a] : [a, b];
  assert.ok(gagnant.faits.tues > 0 && gagnant.faits.combat > 0);
  const g = experienceGagnee(gagnant), p = experienceGagnee(perdant);
  assert.equal(g.total, g.tues + g.duree + g.tenu);
  assert.ok(g.total > p.total, `${g.total} contre ${p.total}`);
  assert.equal(experienceGagnee(creerUnite("z", "io", "hastati", 0, 0, 0)).total || 0, 0);
});

test("des recrues qui comblent les vides font baisser l'expérience", () => {
  const { a, b } = choc({ niveau: 3 }, {}, 5), u = a.fuite ? b : a;
  const pleine = relever(u), seule = relever(u, { hommes: u.effectif });
  assert.equal(pleine.hommes, u.initial);
  assert.ok(pleine.experience < seule.experience);
});

test("dans une armée, chaque troupe a son expérience et son matériel", () => {
  for (const nation of ["grec", "rome", "perse", "carthage"]) {
    const p = profil(nation), l = armees({ io: nation, ia: nation }, undefined, { io: p }).filter((u) => u.camp === "io");
    for (const u of l) assert.deepEqual([u.niveau, u.materiel], [p[u.id.slice(3)].niveau, p[u.id.slice(3)].materiel], u.id);
    assert.ok(new Set(l.map((u) => u.niveau)).size >= 3, `${nation} : au moins trois niveaux d'expérience`);
    assert.ok(new Set(l.map((u) => u.materiel)).size >= 3, `${nation} : au moins trois niveaux de matériel`);
    const vieux = profil(nation, { experience: 2, materiel: 9 });
    assert.ok(Object.keys(p).every((c) => vieux[c].niveau >= p[c].niveau && vieux[c].niveau <= 4 && vieux[c].materiel === 3));
  }
});
