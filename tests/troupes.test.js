import test from "node:test";
import assert from "node:assert/strict";
import { ARMEES, armeeDe, NATIONS } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { armees, profil } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { creerUnite, MODELES } from "../moteur/unites.js";
import { appliquerPlan, PLANS } from "../ia/regles.js";

test("chaque armée est complète : un général, des troupes de sa nation, un niveau pour chacune", () => {
  for (const cle of ARMEES) {
    const { nation, nom, quoi, bataille } = armeeDe(cle);
    assert.ok(nom.length > 3 && quoi.length > 40, cle);
    assert.equal(bataille.filter((t) => t.general).length, 1, `${cle} : un seul général`);
    assert.equal(new Set(bataille.map((t) => t.code)).size, bataille.length, `${cle} : deux codes pareils`);
    assert.equal(new Set(bataille.map((t) => t.nom)).size, bataille.length, `${cle} : deux noms pareils`);
    for (const t of bataille) assert.ok(t.modele in MODELES, `${cle} : ${t.modele}`);
    // Des mercenaires et des alliés, oui, mais le gros de l'armée est du pays.
    assert.ok(bataille.some((t) => t.modele in NATIONS[nation].modeles), cle);
    assert.deepEqual(Object.keys(profil(cle)).sort(), bataille.map((t) => t.code).sort(), `${cle} : le profil`);
  }
  // La première armée d'une nation est son armée de base.
  for (const n of Object.keys(NATIONS)) assert.equal(armeeDe(n).bataille, NATIONS[n].bataille);
});

test("aucune troupe ne se déploie sur une autre", () => {
  for (const cle of ARMEES) {
    const l = armees({ io: cle, ia: "grec" }).filter((u) => u.camp === "io");
    for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) {
      const dx = b.x - a.x, dy = b.y - a.y, c = Math.cos(a.cap), s = Math.sin(a.cap);
      const devant = (a.profondeur + b.profondeur) / 2 - Math.abs(dx * c + dy * s), cote = (a.front + b.front) / 2 - Math.abs(dy * c - dx * s);
      assert.ok(devant < 1 || cote < 16, `${cle} : ${a.nom} sur ${b.nom}`);
    }
  }
});

test("toutes les troupes servent dans au moins une armée ou une bataille", () => {
  const vues = new Set([...ARMEES.flatMap((c) => armeeDe(c).bataille), ...Object.values(BATAILLES).flatMap((b) => b.camps.flatMap((c) => c.bataille.flatMap((t) => t.ligne ?? [t])))].map((t) => t.modele));
  for (const n of Object.values(NATIONS)) for (const m of Object.keys(n.modeles)) assert.ok(vues.has(m), m);
});

/** Une troupe reste à côté d'une bête pendant une minute, sans se battre. */
function aCote(chevaux, bete) {
  const u = creerUnite("u", "io", chevaux, 700, 500, 0), b = creerUnite("b", "io", bete, 700, 560, 0), loin = creerUnite("z", "ia", "hoplites", 1500, 60, Math.PI);
  const f = jouerTour(creerBataille({ unites: [u, b, loin], graine: 4, dureeTour: 60 }));
  return { u, effroi: f.evenements.some((e) => e.type === "effroi") };
}

test("les chevaux craignent les chameaux et les éléphants, même ceux de leur camp", () => {
  for (const bete of ["chameliers", "elephants"]) {
    const { u, effroi } = aCote("asabari", bete);
    assert.ok(effroi && u.cohesion < 0.95 && u.moral < 1, `${bete} : ${u.cohesion} ${u.moral}`);
  }
  assert.ok(!aCote("numides", "elephants").effroi, "les chevaux de Carthage connaissent les éléphants");
  assert.ok(aCote("numides", "chameliers").effroi, "mais pas les chameaux");
  assert.ok(!aCote("hoplites", "elephants").effroi, "des hommes ne sont pas des chevaux");
});

test("des éléphants en fuite désorganisent leur propre ligne bien plus que des hommes", () => {
  const reste = (fuyard) => {
    const ligne = creerUnite("l", "ia", "libyens", 800, 500, Math.PI), f = creerUnite("f", "ia", fuyard, 770, 500, Math.PI), loin = creerUnite("z", "io", "hoplites", 60, 60, 0);
    const e = creerBataille({ unites: [ligne, f, loin], graine: 9, dureeTour: 20 });
    Object.assign(f, { fuite: true, moral: 0.1, depuisFuite: 0 });
    jouerTour(e);
    return ligne.cohesion;
  };
  assert.ok(reste("elephants") < reste("gaulois") - 0.15, `${reste("elephants")} contre ${reste("gaulois")}`);
});

test("un éléphant compte pour dix hommes, et Ia sait commander les nouvelles armées", () => {
  assert.equal(MODELES.elephants.hommes / MODELES.elephants.groupe, 12);
  for (const cle of ARMEES) {
    const e = creerBataille({ unites: armees({ io: cle, ia: cle }), graine: 11, dureeTour: 120 });
    for (let t = 0; t < 3; t++) jouerTour(e, new Map(["io", "ia"].flatMap((c) => [...appliquerPlan(e, c, PLANS[0])])));
    assert.ok(e.unites.every((u) => Number.isFinite(u.x + u.y + u.moral + u.cohesion)), cle);
  }
});
