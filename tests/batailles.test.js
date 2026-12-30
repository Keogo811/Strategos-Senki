import test from "node:test";
import assert from "node:assert/strict";
import { BATAILLES } from "../batailles/index.js";
import { CARTES, LIBRES, carteAuHasard } from "../cartes/index.js";
import { armees, armeesBataille, assecher } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { ACTIONS, SITUATIONS } from "../moteur/consignes.js";
import { creerRelief } from "../moteur/relief.js";
import { MODELES, creerUnite, disques, epaisseur } from "../moteur/unites.js";

const reliefs = Object.fromEntries(Object.values(CARTES).map((c) => [c.cle, creerRelief({ ...c, gouttes: 1500 })]));

test("chaque bataille se déploie au sec, dans sa zone, sans chevauchement", () => {
  for (const b of Object.values(BATAILLES)) {
    const relief = reliefs[b.carte], { places, unites } = armeesBataille(b);
    assert.equal(new Set(unites.map((u) => u.id)).size, unites.length, b.nom);
    for (const u of unites) {
      if (u.attendu) continue; // ils arriveront plus tard, et d'ailleurs
      const [x0, y0, x1, y1] = places[u.camp].zone;
      assert.ok(u.x > x0 && u.x < x1 && u.y > y0 && u.y < y1, `${b.nom} : ${u.nom} hors de sa zone (${u.x.toFixed()}, ${u.y.toFixed()})`);
      assert.ok(relief.bordEau(u.x, u.y) > 10, `${b.nom} : ${u.nom} dans l'eau`);
      assert.match(u.nom, /^(\d+r?e )?(ligne|troupe|tribu|colonne|bande|garde|cohorte|légion|phalange|vague|suite|réserve|dixième)/i, `« La ${u.nom} » doit se dire`);
      for (const c of u.consignes) assert.ok(c.si in SITUATIONS && c.alors in ACTIONS);
    }
    for (const camp of ["io", "ia"]) assert.equal(unites.filter((u) => u.camp === camp && u.general).length, 1, `${b.nom} : un général par camp`);
    for (let i = 0; i < unites.length; i++) for (let j = i + 1; j < unites.length; j++) {
      const [a, c] = [unites[i], unites[j]];
      if (!MODELES[a.modele].serree || !MODELES[c.modele].serree) continue;
      let pire = 0;
      for (const p of disques(a)) for (const q of disques(c)) pire = Math.max(pire, p.r + q.r - Math.hypot(p.x - q.x, p.y - q.y));
      assert.ok(pire < 6, `${b.nom} : ${a.nom} sur ${c.nom} (${pire.toFixed(1)} m)`);
    }
  }
});

test("on peut prendre l'autre camp : mêmes troupes, noms échangés", () => {
  const { unites } = armeesBataille(BATAILLES.cannes, 1);
  assert.ok(unites.some((u) => u.camp === "io" && u.nation === "carthage"));
  assert.ok(unites.some((u) => u.camp === "ia" && u.nation === "rome"));
});

test("un tour se joue sur chaque bataille et sur chaque carte libre", () => {
  for (const b of Object.values(BATAILLES)) {
    const { places, unites } = armeesBataille(b), etat = creerBataille({ relief: reliefs[b.carte], unites, places, dureeTour: 40, graine: 3 });
    jouerTour(etat);
    for (const u of etat.unites) assert.ok(Number.isFinite(u.x + u.y + u.moral), `${b.nom} ${u.nom}`);
  }
  for (const cle of LIBRES) {
    const unites = assecher(armees({ io: "carthage", ia: "grec" }), reliefs[cle]);
    for (const u of unites) assert.ok(reliefs[cle].bordEau(u.x, u.y) > 10, `${cle} : ${u.nom}`);
    jouerTour(creerBataille({ relief: reliefs[cle], unites, dureeTour: 30, graine: 3 }));
  }
});

test("une carte au hasard ne favorise personne : elle se répond par demi-tour", () => {
  const c = carteAuHasard(12);
  assert.deepEqual(carteAuHasard(12), c);
  for (const [x, y] of c.bosses) assert.ok(c.bosses.some(([a, b]) => Math.abs(a - (1600 - x)) < 1e-6 && Math.abs(b - (1000 - y)) < 1e-6));
});

test("la brume cache ce qui est loin, la boue ralentit", async () => {
  const { creerEffets } = await import("../moteur/terrain.js");
  const e = creerEffets(reliefs.trasimene);
  assert.equal(e.voitPoint(700, 600, 1100, 600), false);
  assert.equal(e.voitPoint(700, 600, 760, 600), true);
  const m = creerEffets(reliefs.marais), u = creerUnite("a", "io", "hoplites", 790, 210, 0);
  const sec = creerUnite("b", "io", "hoplites", 640, 500, 0);
  assert.ok(m.freinSol(u, 0) < 0.6 * m.freinSol(sec, 0));
});

test("une troupe deux fois plus profonde a un front plus étroit et tient plus longtemps", () => {
  const duree = (rangs) => {
    let total = 0;
    for (let g = 1; g <= 8; g++) {
      const a = creerUnite("a", "io", "hoplites", 380, 500, 0, null, { rangs }), b = creerUnite("b", "ia", "hoplites", 420, 500, Math.PI);
      const etat = creerBataille({ unites: [a, b], dureeTour: 60, graine: g * 17 });
      const ordres = new Map([["a", { type: "charger", cible: "b" }], ["b", { type: "charger", cible: "a" }]]);
      let t = 0;
      while (!a.fuite && t < 60) { jouerTour(etat, t ? new Map() : ordres); t++; if (b.fuite) { t = 60; break; } }
      total += t;
    }
    return total;
  };
  assert.ok(epaisseur(creerUnite("p", "io", "hoplites", 0, 0, 0, null, { rangs: 16 })) === 2);
  assert.ok(duree(16) > duree(8), "profond");
});
