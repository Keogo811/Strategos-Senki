import test from "node:test";
import assert from "node:assert/strict";
import { appliquerPlan, creerIa, evaluer, PLANS, seDeployer } from "../ia/regles.js";
import { CARTES } from "../cartes/index.js";
import { armees, planterCamps } from "../moteur/armees.js";
import { creerBataille, jouerTour, motifRefus } from "../moteur/bataille.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

const relief = creerRelief({ ...CARTES.collines, gouttes: 1500 }), effets = creerEffets(relief), places = planterCamps(relief);
const bataille = (graine = 1, io = "grec", ia = "rome") => creerBataille({ relief, places, unites: armees({ io, ia }), graine, grade: 3, brouillard: true });

test("Ia ne reçoit ni les ordres, ni les consignes, ni les messagers d'Io", () => {
  const etat = bataille();
  for (const u of etat.unites) if (u.camp === "io") { u.ordre = { type: "charger", cible: "ia-h1" }; u.consignes = [{ si: "flanc", alors: "face", faite: false }]; u.attente = { ordre: u.ordre, a: 3 }; }
  const connu = etatConnu({ ...etat, brouillard: false }, "ia", effets);
  const io = connu.unites.filter((u) => u.camp === "io");
  assert.ok(io.length > 5);
  for (const u of io) assert.ok(u.ordre === null && u.attente === null && u.consignes.length === 0);
  assert.ok(etat.unites.find((u) => u.camp === "io").ordre, "le vrai ordre reste intact");
});

test("ses décisions sont les mêmes, quels que soient les ordres d'Io", () => {
  const decider = (ordre) => { const e = bataille(3); for (const u of e.unites) if (u.camp === "io") u.ordre = ordre; return creerIa({ force: "rivale", graine: 5 }).penser(etatConnu(e, "ia", effets)); };
  const a = decider({ type: "tenir" }), b = decider({ type: "charger", cible: "ia-h1" });
  assert.equal(a.plan, b.plan);
  assert.deepEqual([...a.ordres], [...b.ordres]);
});

test("rêver ne change pas la vraie bataille", () => {
  const e = bataille(2), avant = JSON.stringify(e.unites.map((u) => [u.id, u.x, u.y, u.moral, u.effectif, u.faits]));
  creerIa({ force: "stratege" }).penser(etatConnu(e, "ia", effets));
  assert.equal(JSON.stringify(e.unites.map((u) => [u.id, u.x, u.y, u.moral, u.effectif, u.faits])), avant);
});

test("chaque plan donne des ordres que le moteur accepte, tour après tour", () => {
  for (const [i, p] of PLANS.entries()) {
    const e = bataille(i + 1, ["grec", "rome", "perse", "carthage"][i % 4], ["perse", "carthage", "rome"][i % 3]);
    for (let t = 0; t < 4 && !e.fin; t++) {
      const ordres = appliquerPlan(etatConnu(e, "ia", effets), "ia", p);
      for (const [id, o] of ordres) { const u = e.unites.find((v) => v.id === id); assert.equal(motifRefus(e, u, o), null, `${p.nom} : ${u.nom} ${JSON.stringify(o)}`); }
      jouerTour(e, new Map([...ordres, ...appliquerPlan(etatConnu(e, "io", effets), "io", PLANS[0])]));
    }
  }
});

test("la note d'une bataille est la même vue des deux côtés", () => {
  const e = bataille(4, "grec", "grec");
  assert.ok(Math.abs(evaluer(e, "io") + evaluer(e, "ia") - 1) < 0.01);
});

test("elle se déploie dans sa zone, et plutôt sur les hauteurs", () => {
  const e = bataille(5), haut = () => e.unites.filter((u) => u.camp === "ia").reduce((s, u) => s + relief.altitude(u.x, u.y), 0), avant = haut();
  seDeployer(e, "ia");
  assert.ok(haut() >= avant - 1);
  const [x0, y0, x1, y1] = places.ia.zone;
  for (const u of e.unites) if (u.camp === "ia") assert.ok(u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1);
});

test("Novice oublie des troupes, Stratège jamais", () => {
  const compter = (force) => {
    const etat = creerBataille({ unites: armees({ io: "grec", ia: "grec" }), graine: 3 }), ia = creerIa({ camp: "ia", force, graine: 5 });
    ia.penser(etatConnu(etat, "ia", null));
    etat.tour = 1;
    let n = 0;
    for (let k = 0; k < 4; k++) n += ia.penser(etatConnu(etat, "ia", null)).ordres.size;
    return n / 4 / etat.unites.filter((u) => u.camp === "ia").length;
  };
  assert.equal(compter("stratege"), 1);
  assert.ok(compter("apprentie") < 0.95);
});
