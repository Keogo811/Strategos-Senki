// Qui bat qui ? Chaque bataille se joue deux fois, en échangeant les places : le terrain et l'armée ne
// donnent raison à personne. Usage : node entrainement/mesurer.js <un> <autre> <nombre de batailles> [graine]
// Un joueur s'écrit : hasard, apprentie, rivale, stratege, eleve:io, eleve:ia:4 (génération 4), maitre:ia.
import { readFile } from "node:fs/promises";
import { chargerCerveaux } from "../ia/cerveaux.js";
import { appliquerPlan, creerIa, juge, PLANS } from "../ia/regles.js";
import { bataille, hasardDe } from "../ia/tirage.js";
import { jouerTour } from "../moteur/bataille.js";
import { porteeVue } from "../moteur/meteo.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

export async function joueur(nom, camp, graine) {
  const [force, qui = "ia", generation] = nom.split(":"), h = hasardDe(graine + (camp === "io" ? 1 : 2));
  if (force === "hasard") { const plan = PLANS[Math.floor(h() * PLANS.length)]; return { penser: (e) => ({ ordres: appliquerPlan(e, camp, plan), consignes: new Map() }) }; }
  const c = force === "eleve" || force === "maitre" ? await chargerCerveaux((n) => readFile(new URL(`../ia/poids/${n}.json`, import.meta.url), "utf8").then(JSON.parse)) : null;
  return creerIa({ camp, force, graine, ...(c && { instinct: c.instinct(qui, generation === undefined ? undefined : Number(generation)), instinctAdverse: c.instinct(qui === "io" ? "ia" : "io"), noteur: force === "maitre" ? juge(c.oeil) : null }) });
}

/** Joue la bataille numéro `graine`. Rend le vainqueur, et le temps que chacun a mis à penser. */
export async function duel(noms, graine) {
  const { etat } = bataille(graine), effets = creerEffets(etat.relief, () => porteeVue(etat)), temps = { io: 0, ia: 0 }, j = {};
  for (const c of ["io", "ia"]) j[c] = await joueur(noms[c], c, graine);
  etat.leger = true;
  while (!etat.fin && etat.tour < 42) {
    const ordres = new Map();
    for (const c of ["io", "ia"]) {
      const t0 = performance.now(), r = j[c].penser(etatConnu(etat, c, effets));
      temps[c] += performance.now() - t0;
      for (const [id, l] of r.consignes) { const u = etat.unites.find((x) => x.id === id); if (u) u.consignes = l; }
      for (const [id, o] of r.ordres) ordres.set(id, o);
    }
    jouerTour(etat, ordres);
  }
  return { vainqueur: etat.fin?.vainqueur ?? null, tours: etat.tour, temps };
}

if (process.argv[1]?.endsWith("mesurer.js")) {
  const [un, autre, n, debut = "900000"] = process.argv.slice(2), b = { gagne: 0, nul: 0, perd: 0 }, t = [0, 0], tours = [0, 0];
  for (let g = Number(debut); g < Number(debut) + Number(n); g++) for (const camp of ["io", "ia"]) {
    const r = await duel(camp === "io" ? { io: un, ia: autre } : { io: autre, ia: un }, g);
    b[r.vainqueur === camp ? "gagne" : r.vainqueur ? "perd" : "nul"]++;
    t[0] += r.temps[camp]; t[1] += r.temps[camp === "io" ? "ia" : "io"]; tours[0] += r.tours;
  }
  const total = b.gagne + b.perd + b.nul, p = (b.gagne + b.nul / 2) / total, marge = 1.96 * Math.sqrt((p * (1 - p)) / total);
  console.log(`${un} contre ${autre} : ${b.gagne} gagnées, ${b.perd} perdues, ${b.nul} nulles sur ${total}. ${(100 * p).toFixed(0)} % ± ${(100 * marge).toFixed(0)}. Temps par tour : ${(t[0] / tours[0]).toFixed(0)} ms contre ${(t[1] / tours[0]).toFixed(0)} ms.`);
}
