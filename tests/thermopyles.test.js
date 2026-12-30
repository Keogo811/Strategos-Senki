// Les Thermopyles : une montagne qu'on peut vraiment franchir, un verdict juste, et deux versions.
import test from "node:test";
import assert from "node:assert/strict";
import { BATAILLES } from "../batailles/index.js";
import { CARTES } from "../cartes/index.js";
import { armeesBataille, armeesEssai, reglesBataille } from "../moteur/armees.js";
import { creerBataille, jouerTour, maitreDuTerrain, photographier } from "../moteur/bataille.js";
import { preparerLecon } from "../ia/lecon.js";
import { creerRelief } from "../moteur/relief.js";
import { creerUnite } from "../moteur/unites.js";
import { OUVRAGES } from "../moteur/ouvrages.js";
import { appliquerPlan } from "../ia/regles.js";
import { HISTOIRES } from "../jeu/dialogues.js";
import { LIVRES, SITE } from "../jeu/livres.js";
import { butDe, verdict } from "../jeu/verdict.js";

const relief = creerRelief(CARTES.thermopyles), noms = { io: "Io", ia: "Ia" };
const preparer = (cle, mien = 0, graine = 3) => { const b = BATAILLES[cle], a = armeesBataille(b, mien); return creerBataille({ relief, ...a, graine, grade: 3, ...reglesBataille(b, mien) }); };
const libre = { io: { fuite: [1, 0], zone: [0, 0, 1600, 1000] }, ia: { fuite: [-1, 0], zone: [0, 0, 1600, 1000] } };

function marcher(modele, depart, chemin, minutes) {
  const u = creerUnite("io-a", "io", modele, ...depart, 0, null, { hommes: 240 }), e = creerBataille({ relief, unites: [u, creerUnite("ia-b", "ia", "hoplites", 60, 200, 0)], dureeTour: 60, places: libre, jour: 1e6 }), [x, y] = chemin[chemin.length - 1];
  let n = 0;
  while (n < minutes && Math.hypot(u.x - x, u.y - y) > 12) jouerTour(e, n++ ? new Map() : new Map([["io-a", { type: "marcher", chemin }]]));
  return { u, minutes: n, arrive: Math.hypot(u.x - x, u.y - y) <= 12 };
}

test("la montagne se franchit : lentement par la pente, en ordre par le sentier", () => {
  assert.ok(!("falaise" in OUVRAGES), "plus de mur invisible");
  const pente = marcher("hoplites", [940, 420], [[940, 600], [930, 725]], 40), trace = marcher("hoplites", [1100, 430], [[1068, 490], [1030, 535], [1062, 585], [1040, 640], [1052, 690], [1020, 737]], 40);
  assert.ok(pente.arrive && trace.arrive, "on arrive en haut");
  assert.ok(trace.minutes < pente.minutes * 0.75 && trace.u.fatigue < pente.u.fatigue * 0.7 && trace.u.cohesion > 0.7, `${trace.minutes} contre ${pente.minutes} minutes`);
  // Et de la crête, on retombe sur le passage.
  assert.ok(marcher("hoplites", [905, 729], [[935, 640], [940, 590], [930, 440]], 40).arrive);
});

test("un sentier est plat en travers, sans arbres, et ne grimpe jamais trop", () => {
  for (const [x, y] of BATAILLES.thermopyles.camps[1].bataille.find((t) => t.code === "r1").route.slice(0, -1)) {
    assert.ok(relief.distancePiste(x, y) < 12, `${x},${y} n'est pas sur le sentier`);
    assert.equal(relief.foret(x, y), 0);
    assert.ok(relief.pente(x, y) < 0.3, `${x},${y} : ${relief.pente(x, y)}`);
  }
  assert.ok(relief.pente(940, 520) > 0.25, "à côté, c'est une montagne");
});

test("un camp pris n'est pas une défaite aux Thermopyles, et une armée détruite en est une", () => {
  const e = preparer("thermopyles");
  Object.assign(e.camps.io, { prise: 1, pris: true });
  const tenir = new Map(e.unites.map((u) => [u.id, { type: "tenir" }]));
  jouerTour(e, tenir); jouerTour(e, tenir);
  assert.equal(e.fin, null, "l'armée est intacte : on continue");
  // L'armée perse est détruite, le général est mort, et les Grecs sont à 90 %.
  for (const u of e.unites) if (u.camp === "ia" && !u.attendu) Object.assign(u, { perdue: true, effectif: 0 }); else u.effectif = Math.round(u.effectif * 0.9);
  jouerTour(e, tenir);
  assert.equal(e.fin.vainqueur, "io");
  assert.equal(verdict(e.fin, "io", noms, e).titre, "L'armée d'Ia s'est rompue");
});

test("aux Thermopyles, tenir jusqu'au soir suffit ; le jour a la bonne longueur", () => {
  const e = preparer("thermopyles"); e.temps = e.jour - 60; e.dureeTour = 60; e.moments = [];
  jouerTour(e, new Map(e.unites.map((u) => [u.id, { type: "tenir" }])));
  assert.deepEqual([e.fin.vainqueur, e.fin.nuit, e.jour], ["io", true, 5400]);
  assert.equal(verdict(e.fin, "io", noms, e).titre, "Tu as tenu jusqu'au soir");
  assert.match(verdict(e.fin, "ia", noms, e).raison, /avant la nuit/);
});

test("dans la version du livre, prendre leur camp suffit", () => {
  const e = preparer("deviation"); e.moments = [];
  assert.match(butDe(e, "io", BATAILLES.deviation), /prendre leur camp/);
  Object.assign(e.camps.ia, { prise: 1, pris: true });
  jouerTour(e, new Map(e.unites.map((u) => [u.id, { type: "tenir" }])));
  assert.deepEqual([e.fin.vainqueur, e.fin.place], ["io", true]);
  assert.equal(verdict(e.fin, "ia", noms, { ...e, bataille: BATAILLES.deviation }).titre, "Ton camp est pris");
});

test("le soir, le terrain appartient à celui qui y est resté", () => {
  const e = creerBataille({ unites: armeesEssai() });
  assert.equal(maitreDuTerrain(e), null, "deux armées égales : personne");
  for (const u of e.unites.filter((x) => x.camp === "ia").slice(0, 5)) u.fuite = true;
  assert.equal(maitreDuTerrain(e), "io");
});

test("une armée n'est « rompue » que si elle l'est", () => {
  for (const camp of ["io", "ia"]) for (const vainqueur of ["io", "ia"]) for (const plus of [{ place: true }, { nuit: true }, { nuit: true, terrain: true }]) for (const spectateur of [false, true]) {
    const v = verdict({ vainqueur, tour: 9, ...plus }, camp, noms, { siege: "ia", bataille: { ville: plus.place }, spectateur });
    assert.ok(!/rompue/.test(v.titre), v.titre);
    if (!spectateur) assert.notEqual(v.titre, verdict({ vainqueur: vainqueur === "io" ? "ia" : "io", tour: 9, ...plus }, camp, noms, { siege: "ia" }).titre);
  }
});

test("les Immortels du sentier suivent leur route, et les Phocidiens gardent leur poste", () => {
  const e = preparer("thermopyles"), r1 = e.unites.find((u) => u.id === "ia-r1"), f1 = e.unites.find((u) => u.id === "io-f1"), plans = BATAILLES.thermopyles.camps.map((c) => c.plan);
  f1.x = f1.px = 1520; f1.y = f1.py = 250; // personne ne garde le sentier
  e.temps = 1500;
  let loin = 0;
  for (let t = 0; t < 14 && r1.route; t++) { jouerTour(e, new Map([...appliquerPlan(e, "io", plans[0]), ...appliquerPlan(e, "ia", plans[1])])); if (!r1.engage) loin = Math.max(loin, relief.distancePiste(r1.x, r1.y)); if (e.fin) break; }
  assert.ok(r1.x > 1380 && r1.y < 620, `${r1.x | 0},${r1.y | 0}`);
  assert.ok(loin < 40, `sorti du sentier de ${loin | 0} m`);
  const garde = preparer("thermopyles"); assert.deepEqual(appliquerPlan(garde, "io", plans[0]).get("io-f1"), { type: "tenir" });
});

test("la leçon ne parle pas de malus quand le camp était tout l'enjeu", () => {
  const e = preparer("deviation"); e.moments = [];
  const avant = photographier(e); Object.assign(e.camps.ia, { prise: 1, pris: true });
  const film = jouerTour(e, new Map(e.unites.map((u) => [u.id, { type: "tenir" }])));
  const l = preparerLecon([{ avant, apres: photographier(e), evenements: film.evenements, ordres: new Map(), consignes: new Map() }], "io", true);
  assert.equal(l.cause, "camp"); assert.match(l.regle, /tout se jouait/);
});

test("la version du livre dit qu'elle en est une, et mène au livre", () => {
  const b = BATAILLES.deviation;
  assert.ok(b.uchronie.lien.startsWith(SITE) && /n'est arrivé/.test(b.doute));
  assert.ok(LIVRES.length >= 5 && LIVRES.every((l) => l.texte.length > 40 && l.cle));
  assert.ok(HISTOIRES.thermopyles.avant.some(([q, t]) => q === "io" && /gauche du roi/.test(t)), "Io était l'un des Trois Cents");
});
