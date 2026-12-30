import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { chargerCerveaux } from "../ia/cerveaux.js";
import { appliquerPlan, creerIa, FORCES, juge, PLANS } from "../ia/regles.js";
import { CoupDoeil, Instinct, lireEntree, NETTETE } from "../ia/reseau.js";
import { noterPlans } from "../ia/reves.js";
import { bataille, hasardDe } from "../ia/tirage.js";
import { lireEtat, lireSituation, N_BATAILLE, N_SITUATION, N_TROUPE } from "../ia/traits.js";
import { jouerTour } from "../moteur/bataille.js";
import { Partie } from "../jeu/partie.js";

const lire = (n) => Promise.resolve(JSON.parse(readFileSync(new URL(`../ia/poids/${n}.json`, import.meta.url))));
const cerveaux = await chargerCerveaux(lire);

test("le coup d'œil donne dans le navigateur le même chiffre qu'en Python", () => {
  const oeil = new CoupDoeil(JSON.parse(readFileSync(new URL("../ia/poids/coup-d-oeil.json", import.meta.url))));
  for (const e of JSON.parse(readFileSync(new URL("./exemples-reseau.json", import.meta.url)))) {
    const p = oeil.chance({ moi: Float32Array.from(e.moi), lui: Float32Array.from(e.lui), bataille: Float32Array.from(e.bataille) });
    assert.ok(Math.abs(p - e.chance) < 2e-3, `${p} au lieu de ${e.chance}`);
  }
});

test("les deux camps se partagent toujours exactement 100 % des chances", () => {
  for (const g of [3, 8, 21]) {
    const { etat } = bataille(g), a = cerveaux.oeil.juger(etat, "io"), b = cerveaux.oeil.juger(etat, "ia");
    assert.ok(Math.abs(a + b - 1) < 1e-4, `${a} + ${b}`);
    const v = lireEtat(etat, "io");
    assert.equal(v.moi.length % N_TROUPE, 0); assert.equal(v.bataille.length, N_BATAILLE); assert.equal(lireSituation(etat, "io").length, N_SITUATION);
    assert.equal(lireEntree(etat, "io", cerveaux.oeil).length, cerveaux.instinct("io").couches[0].entrees);
  }
});

test("une armée deux fois plus petite a moins de chances", () => {
  const { etat } = bataille(5), avant = cerveaux.oeil.juger(etat, "io");
  for (const u of etat.unites) if (u.camp === "io") { u.effectif *= 0.35; u.moral = 0.3; }
  assert.ok(cerveaux.oeil.juger(etat, "io") < avant - 0.1);
});

test("la descente de gradient écrite à la main descend vraiment", () => {
  const eleve = cerveaux.instinct("io"), h = hasardDe(4), n = eleve.couches[0].entrees, lecons = Array.from({ length: 12 }, () => ({ x: Float32Array.from({ length: n }, (_, i) => eleve.norme.moyenne[i] + (h() - 0.5) * 2 * eleve.norme.ecart[i]), notes: Array.from({ length: PLANS.length }, () => h() * 0.3) }));
  // Ce qu'il cherche à faire monter : la note moyenne de ses choix, plus un peu d'hésitation.
  const but = (e) => lecons.reduce((s, l) => { const { p } = e.chances(l.x); return s + l.notes.reduce((t, v, i) => t + p[i] * (v / NETTETE - Math.log(p[i] + 1e-9)), 0); }, 0) / lecons.length;
  // Le gradient, comparé à ce qu'on trouve en bougeant un seul poids.
  for (const [k, i] of [[1, 137], [0, 1200], [2, 40]]) {
    const c = eleve.couches[k], avant = c.w[i], pas = 1e-2;
    c.w[i] = avant + pas; const haut = but(eleve); c.w[i] = avant - pas; const bas = but(eleve); c.w[i] = avant;
    const attendu = (haut - bas) / (2 * pas), copie = new Instinct(eleve.exporter()), w0 = copie.couches[k].w[i];
    copie.apprendre(lecons, 1);
    assert.ok(Math.abs(copie.couches[k].w[i] - w0 - attendu) < 5e-3 + 0.1 * Math.abs(attendu), `couche ${k} : ${copie.couches[k].w[i] - w0} au lieu de ${attendu}`);
  }
  const depart = but(eleve);
  for (let k = 0; k < 300; k++) eleve.apprendre(lecons, 0.05);
  assert.ok(but(eleve) > depart + 0.3, `${depart} puis ${but(eleve)}`);
});

test("mini_torch calcule les mêmes gradients qu'en bougeant chaque poids", (t) => {
  const r = spawnSync("python3", ["-c", `
import sys; sys.path.insert(0, "entrainement")
import numpy as np, mini_torch as torch
from mini_torch import nn
torch.manual_seed(1); r = np.random.default_rng(2)
m = nn.Sequential(nn.Linear(6, 8), nn.ReLU(), nn.Linear(8, 4)); x = r.normal(size=(5, 6)).astype(np.float32); y = r.dirichlet(np.ones(4), 5).astype(np.float32)
f = lambda: -(nn.functional.log_softmax(m(torch.from_numpy(x)), 1) * torch.from_numpy(y)).sum(1).mean()
p = list(m.parameters()); perte = f(); perte.backward(); pire = 0
for q in p:
    for _ in range(4):
        i = tuple(r.integers(0, n) for n in q.data.shape); v = float(q.data[i]); q.data[i] = v + 1e-2; a = f().item(); q.data[i] = v - 1e-2; b = f().item(); q.data[i] = v
        pire = max(pire, abs((a - b) / 2e-2 - float(np.asarray(q.grad if isinstance(q.grad, np.ndarray) else q.grad.data)[i])))
print(pire)`], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  if (r.error || /No module named 'numpy'/.test(r.stderr)) return t.skip("Python ou numpy absent");
  assert.ok(Number(r.stdout) < 5e-3, r.stdout + r.stderr);
});

test("un rêve ne change rien à la vraie bataille", () => {
  const { etat } = bataille(11);
  etat.leger = true;
  for (let i = 0; i < 2; i++) jouerTour(etat, appliquerPlan(etat, "io", PLANS[1]));
  const avant = JSON.stringify(etat.unites.map((u) => [u.x, u.y, u.moral, u.effectif]));
  const notes = noterPlans(etat, "io", [PLANS[0]], cerveaux.oeil, 3);
  assert.equal(JSON.stringify(etat.unites.map((u) => [u.x, u.y, u.moral, u.effectif])), avant);
  for (const q of ["io", "ia"]) { assert.equal(notes[q].length, PLANS.length); for (const v of notes[q]) assert.ok(v >= -0.01 && v <= 1.01, `${v}`); }
});

test("l'Élève et le Maître jouent avec leurs réseaux, et disent leurs chances", () => {
  const { etat } = bataille(17);
  etat.leger = true;
  for (const force of ["eleve", "maitre"]) {
    assert.ok(FORCES[force].apprend);
    const ia = creerIa({ force, camp: "ia", graine: 2, instinct: cerveaux.instinct("ia"), instinctAdverse: cerveaux.instinct("io"), noteur: force === "maitre" ? juge(cerveaux.oeil) : null }), r = ia.penser(etat);
    assert.ok(r.ordres.size > 3); assert.equal(r.chances.length, PLANS.length);
    assert.ok(Math.abs(r.chances.reduce((s, v) => s + v, 0) - 1) < 1e-3);
  }
});

test("un observateur voit tout, ne commande rien, et deux généraux jouent à sa place", async () => {
  const { etat } = bataille(9), general = (camp) => { const ia = creerIa({ force: "eleve", camp, graine: 1, instinct: cerveaux.instinct(camp) }); return { penser: (e) => Promise.resolve(ia.penser(e)) }; };
  const p = new Partie(etat, general("ia"));
  p.autre = general("io");
  assert.ok(p.spectateur);
  for (const u of etat.unites) assert.ok(p.visible(u));
  await p.lancer(); await p.lancer();
  assert.equal(p.phase, "film");
  for (const c of ["io", "ia"]) { assert.ok(p.pensees[0][c].plan); assert.ok(etat.unites.some((u) => u.camp === c && p.journal[0].ordres.has(u.id))); }
});
