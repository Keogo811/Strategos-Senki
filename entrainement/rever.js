// L'école des rêves : on joue une bataille avec l'instinct du moment, et une ou deux fois on arrête tout
// pour imaginer la suite avec chacun des quinze plans (ia/reves.js). Chaque arrêt fait une leçon.
// Usage : node entrainement/rever.js <reglages.json> <première graine> <nombre de batailles> <sortie.jsonl>
import { readFileSync, writeFileSync } from "node:fs";
import { appliquerPlan, PLANS } from "../ia/regles.js";
import { CoupDoeil, Instinct, tirer } from "../ia/reseau.js";
import { lecon } from "../ia/reves.js";
import { bataille } from "../ia/tirage.js";
import { jouerTour } from "../moteur/bataille.js";
import { porteeVue } from "../moteur/meteo.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

const reglages = JSON.parse(readFileSync(process.argv[2], "utf8")), debut = Number(process.argv[3]), n = Number(process.argv[4]), lignes = [];
const lire = (f) => JSON.parse(readFileSync(f, "utf8")), oeil = new CoupDoeil(lire(reglages.oeil)), eleves = { io: new Instinct(lire(reglages.io), oeil), ia: new Instinct(lire(reglages.ia), oeil) };
const arrondir = (l) => Array.from(l, (v) => Math.round(v * 1e4) / 1e4);
for (let g = debut; g < debut + n; g++) {
  const { h, etat } = bataille(g), effets = creerEffets(etat.relief, () => porteeVue(etat)), plans = {}, moments = new Set([h() < 0.5 ? 0 : 3, 6 + 3 * Math.floor(h() * 3)]);
  etat.leger = true;
  while (!etat.fin && etat.tour < 20) {
    const vus = { io: etatConnu(etat, "io", effets), ia: etatConnu(etat, "ia", effets) }, ordres = new Map();
    // Une fois sur quatre, un plan au hasard : sinon l'élève ne verrait que les batailles qu'il aime.
    if (etat.tour % 3 === 0) for (const c of ["io", "ia"]) plans[c] = PLANS[h() < 0.25 ? Math.floor(h() * PLANS.length) : tirer(eleves[c].devant(vus[c], c), h)];
    if (moments.has(etat.tour)) {
      const c = h() < 0.5 ? "io" : "ia", l = lecon(vus[c], c, eleves[c === "io" ? "ia" : "io"], oeil, h, 1000 + g);
      lignes.push(JSON.stringify({ x: arrondir(l.x), io: arrondir(l.io), ia: arrondir(l.ia), t: etat.tour }));
    }
    for (const c of ["io", "ia"]) for (const [id, o] of appliquerPlan(vus[c], c, plans[c])) ordres.set(id, o);
    jouerTour(etat, ordres);
  }
}
writeFileSync(process.argv[5], lignes.join("\n") + "\n");
