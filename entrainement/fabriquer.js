// Fabrique les données du coup d'œil : des batailles entières entre deux généraux simulés, avec toutes
// les armées, toutes les cartes et tous les temps. À chaque tour, on note ce que l'on voit ; à la fin,
// qui a gagné. Usage : node entrainement/fabriquer.js <première graine> <nombre> <fichier sans extension>
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { doctrineDe, GENERAUX } from "../generaux/index.js";
import { appliquerPlan, PLANS } from "../ia/regles.js";
import { bataille } from "../ia/tirage.js";
import { lireEtat, N_TROUPE } from "../ia/traits.js";
import { jouerTour } from "../moteur/bataille.js";
import { porteeVue } from "../moteur/meteo.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

/** Des généraux de tous les styles : les plans du jeu, ceux des grands généraux, et des gens qui changent d'avis. */
const TOUS = [...PLANS, ...Object.keys(GENERAUX).flatMap((g) => doctrineDe(g).plans)];
export function jouerAuHasard(etat, h, noter) {
  const effets = creerEffets(etat.relief, () => porteeVue(etat)), un = (l) => l[Math.floor(h() * l.length)], plans = { io: un(TOUS), ia: un(TOUS) }, caprice = { io: h() * 0.25, ia: h() * 0.25 };
  etat.leger = true;
  while (!etat.fin && etat.tour < 42) {
    noter?.(etat);
    for (const c of ["io", "ia"]) if (etat.tour && h() < caprice[c]) plans[c] = un(TOUS);
    jouerTour(etat, new Map(["io", "ia"].flatMap((c) => [...appliquerPlan(etatConnu(etat, c, effets), c, plans[c])])));
  }
  return etat;
}

const octets = (t) => Int8Array.from(t, (v) => Math.max(-127, Math.min(127, Math.round(v * 60)))); // un nombre par octet : assez pour apprendre

if (process.argv[1]?.endsWith("fabriquer.js")) {
  const debut = Number(process.argv[2]), n = Number(process.argv[3]), sortie = process.argv[4], t0 = Date.now();
  mkdirSync(dirname(sortie), { recursive: true });
  writeFileSync(`${sortie}.bin`, ""); writeFileSync(`${sortie}.jsonl`, "");
  for (let g = debut; g < debut + n; g++) {
    const { h, etat } = bataille(g), vues = [];
    jouerAuHasard(etat, h, (e) => { const v = lireEtat(e, "io"); vues.push({ v, tour: e.tour }); });
    const y = !etat.fin?.vainqueur ? 0.5 : etat.fin.vainqueur === "io" ? 1 : 0;
    const lignes = vues.map(({ v, tour }) => JSON.stringify({ b: g, t: tour, y, a: v.moi.length / N_TROUPE, c: v.lui.length / N_TROUPE, g: Array.from(v.bataille, (x) => Math.round(x * 1000) / 1000) }));
    appendFileSync(`${sortie}.bin`, Buffer.concat(vues.flatMap(({ v }) => [Buffer.from(octets(v.moi).buffer), Buffer.from(octets(v.lui).buffer)])));
    appendFileSync(`${sortie}.jsonl`, `${lignes.join("\n")}\n`);
    if ((g - debut) % 100 === 99) console.log(`${g - debut + 1} batailles, ${((Date.now() - t0) / 1000 / (g - debut + 1)).toFixed(2)} s chacune`);
  }
}
