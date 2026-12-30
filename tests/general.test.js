import test from "node:test";
import assert from "node:assert/strict";
import { armees } from "../moteur/armees.js";
import { creerBataille, jouerTour, photographier } from "../moteur/bataille.js";
import { chanceDeTomber, GENERAL, generalDe, nommerGeneral } from "../moteur/general.js";
import { delaiOrdre } from "../moteur/grades.js";
import { creerUnite } from "../moteur/unites.js";
import { choisirGeneral, creerIa } from "../ia/regles.js";
import { etatConnu } from "../moteur/vision.js";

const bataille = (graine = 1, io = "grec", ia = "rome") => creerBataille({ unites: armees({ io, ia }), graine, grade: 4 });
const enFuite = (general) => {
  const u = creerUnite("io-a", "io", "hoplites", 700, 500, 0), loin = creerUnite("ia-a", "ia", "hoplites", 1400, 500, Math.PI);
  u.general = general;
  const e = creerBataille({ unites: [u, loin], graine: 7, dureeTour: 60 });
  Object.assign(u, { fuite: true, moral: 0.1 });
  return e;
};

test("avant la bataille, le général va avec n'importe quelle troupe ; ensuite, il y reste", () => {
  const e = bataille();
  for (const u of e.unites.filter((v) => v.camp === "io")) {
    assert.ok(nommerGeneral(e, u));
    assert.equal(e.unites.filter((v) => v.camp === "io" && v.general).length, 1);
    assert.equal(generalDe(e, "io"), u);
  }
  assert.ok(generalDe(e, "ia"), "l'autre camp garde le sien");
  jouerTour(e);
  assert.equal(nommerGeneral(e, e.unites[0]), false);
});

test("la troupe du général perd courage deux fois moins vite", () => {
  const perte = (general) => {
    const a = creerUnite("io-a", "io", "hoplites", 700, 500, 0), b = creerUnite("ia-a", "ia", "hoplites", 709, 500, Math.PI);
    a.general = general;
    const e = creerBataille({ unites: [a, b], graine: 3, dureeTour: 180 });
    jouerTour(e);
    return 1 - a.moral;
  };
  assert.ok(perte(true) < perte(false) * 0.7, `${perte(true).toFixed(2)} contre ${perte(false).toFixed(2)}`);
});

test("le général se remet d'une déroute bien avant les autres", () => {
  const tours = (general) => { let s = 0; for (let g = 0; g < 12; g++) { const e = enFuite(general); e.grain = g * 97 + 1; let t = 0; while (e.unites[0].fuite && !e.unites[0].perdue && t++ < 12) jouerTour(e); s += e.temps / e.dureeTour; } return s / 12; };
  const lui = tours(true), autres = tours(false);
  assert.ok(lui < 1.6, `lui : ${lui.toFixed(1)} minutes`);
  assert.ok(autres > lui * 1.8, `les autres : ${autres.toFixed(1)} minutes`);
});

test("s'il meurt, toute l'armée le paie et les ordres arrivent plus tard", () => {
  assert.ok(Math.abs(chanceDeTomber(40, 360) - 0.137) < 0.01);
  let morts = 0;
  for (let g = 0; g < 60 && !morts; g++) {
    const e = bataille(g * 13 + 1), chef = generalDe(e, "io"), autre = e.unites.find((u) => u.camp === "io" && u !== chef);
    Object.assign(chef, { x: 700, y: 500 });
    const ennemi = e.unites.find((u) => u.camp === "ia" && u.modele === "principes");
    Object.assign(ennemi, { x: 712, y: 500 });
    let film = null;
    for (let t = 0; t < 20 && !e.chefsMorts?.io; t++) film = jouerTour(e, new Map([[ennemi.id, { type: "charger", cible: chef.id }]]));
    if (!e.chefsMorts?.io) continue;
    morts++;
    assert.equal(generalDe(e, "io"), null);
    assert.equal(film.evenements.filter((x) => x.type === "chefmort" && x.camp === "io").length, 1);
    assert.ok(delaiOrdre(e, autre) >= GENERAL.lieutenant);
  }
  assert.ok(morts, "le général est mort au moins une fois");
});

test("Ia place son général selon trois idées, et rêver de sa mort ne tue personne", () => {
  const e = bataille(5, "rome", "carthage"), choix = [0.1, 0.7, 0.95].map((h) => choisirGeneral(e, "ia", h));
  assert.ok(choix.every((u) => u?.camp === "ia"));
  assert.equal(choix[2].type, "cavalerie");
  creerIa({ camp: "ia", force: "stratege", graine: 2 }).penser(etatConnu(e, "ia", null));
  assert.equal(e.chefsMorts, undefined);
  const copie = photographier(e), a = jouerTour(e), b = jouerTour(copie);
  assert.deepEqual(a.images.at(-1).map((u) => [u.id, u.x, u.general]), b.images.at(-1).map((u) => [u.id, u.x, u.general]));
});

test("chaque armée du jeu a un général, même sans un seul fantassin", async () => {
  const [{ ARMEES }, { choisirGeneral }, { CARTES }, { armees: ranger, planterCamps }, { creerRelief }] = await Promise.all(["../armees/index.js", "../ia/regles.js", "../cartes/index.js", "../moteur/armees.js", "../moteur/relief.js"].map((f) => import(f)));
  const terrain = creerRelief({ ...CARTES.plaine, gouttes: 500 }), places = planterCamps(terrain);
  for (const a of ARMEES) {
    const etat = creerBataille({ relief: terrain, places, unites: ranger({ io: a, ia: a }, places), graine: 1 });
    for (const camp of ["io", "ia"]) for (const h of [0, 0.3, 0.6, 0.95]) assert.equal(choisirGeneral(etat, camp, h)?.camp, camp, `${a}, ${camp}, ${h}`);
  }
});
