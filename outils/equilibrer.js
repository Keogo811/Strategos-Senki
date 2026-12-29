// Des centaines de batailles sans affichage, pour voir ce qui est juste et ce qui ne l'est pas.
// Usage : node outils/equilibrer.js [batailles par duel, 40 par défaut] [mode] [carte] [filtre sur le nom]
// mode « plans » (par défaut) : chaque camp tire un plan au sort et le garde. Rapide.
// mode « novice », « rivale » ou « stratege » : de vraies Ia. Cent fois plus lent.
// Les camps sont échangés à chaque fois : ce qu'on mesure vient de l'armée, pas du côté.
import { NATIONS } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { CARTES } from "../cartes/index.js";
import { appliquerPlan, creerIa, PLANS } from "../ia/regles.js";
import { armees, armeesBataille, assecher, planterCamps } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

const reliefs = new Map();
const terrain = (cle) => { if (!reliefs.has(cle)) { const relief = creerRelief(CARTES[cle]); reliefs.set(cle, { relief, effets: creerEffets(relief) }); } return reliefs.get(cle); };

/** Joue une bataille entière entre deux Ia. */
export function jouer({ relief, effets, unites, places, graine, force = "plans", tours = 40, pareils = null }) {
  const etat = creerBataille({ relief, unites, graine, grade: 3, brouillard: Boolean(relief), ...(places && { places }) });
  // Les plans se rencontrent dans tous les ordres, au fil des graines.
  const tirer = (k) => { const p = PLANS[k % PLANS.length]; return { penser: (e, c) => ({ ordres: appliquerPlan(e, c, p), consignes: [] }) }; };
  const memePlan = pareils && { penser: (e, c) => ({ ordres: appliquerPlan(e, c, pareils), consignes: [] }) };
  const ia = memePlan ? { io: memePlan, ia: memePlan } : force === "plans" ? { io: tirer(graine), ia: tirer(Math.floor(graine / PLANS.length) + graine * 5) } : { io: creerIa({ camp: "io", force, graine }), ia: creerIa({ camp: "ia", force, graine: graine + 1 }) };
  while (!etat.fin && etat.tour < tours) {
    const [a, b] = ["io", "ia"].map((c) => ia[c].penser(etatConnu(etat, c, effets), c));
    jouerTour(etat, new Map([...a.ordres, ...b.ordres]), new Map([...a.consignes, ...b.consignes]));
  }
  return etat;
}
export const pertes = (etat, camp) => { const l = etat.unites.filter((u) => u.camp === camp); return 1 - l.reduce((s, u) => s + u.effectif, 0) / l.reduce((s, u) => s + u.initial, 0); };

function resumer(nom, etats, premier) {
  const s = { a: 0, b: 0, nul: 0 };
  let minutes = 0, gagnant = 0, perdant = 0, camps = 0;
  etats.forEach((e, i) => {
    const v = e.fin?.vainqueur;
    s[!v ? "nul" : v === premier(i) ? "a" : "b"]++;
    minutes += e.temps / 60; camps += Number(e.camps.io.pris) + Number(e.camps.ia.pris);
    if (v) { gagnant += pertes(e, v); perdant += pertes(e, v === "io" ? "ia" : "io"); }
  });
  const n = etats.length, d = n - s.nul || 1;
  console.log(`${nom.padEnd(34)} ${String(s.a).padStart(3)} - ${String(s.b).padEnd(3)} nul ${String(s.nul).padEnd(2)} ${String(Math.round(minutes / n)).padStart(3)} min   pertes ${Math.round((100 * gagnant) / d)} % / ${Math.round((100 * perdant) / d)} %   camps pris ${(camps / n).toFixed(2)}`);
}

if (process.argv[1]?.endsWith("equilibrer.js")) {
  const n = Number(process.argv[2]) || 40, force = process.argv[3] ?? "plans", carte = process.argv[4] ?? "plaine", cles = Object.keys(NATIONS), filtre = new RegExp(process.argv[5] ?? ".", "i");
  const { relief, effets } = terrain(carte), places = planterCamps(relief);
  console.log(`${n} batailles par duel, mode « ${force} », carte « ${carte} »\n`);
  for (let i = 0; i < cles.length; i++) for (let j = i; j < cles.length; j++) {
    if (!filtre.test(`${NATIONS[cles[i]].nom} contre ${NATIONS[cles[j]].nom}`)) continue;
    const etats = Array.from({ length: n }, (_, g) => jouer({ relief, effets, places, force, graine: g * 37 + 5, unites: assecher(armees(g % 2 ? { io: cles[j], ia: cles[i] } : { io: cles[i], ia: cles[j] }), relief) }));
    resumer(`${NATIONS[cles[i]].nom} contre ${NATIONS[cles[j]].nom}`, etats, (g) => (g % 2 ? "ia" : "io"));
  }
  console.log("\nLes vraies batailles, avec leur déploiement\n");
  for (const b of Object.values(BATAILLES)) {
    if (!filtre.test(b.nom)) continue;
    const t = terrain(b.carte);
    const etats = Array.from({ length: n }, (_, g) => { const { places: p, unites } = armeesBataille(b); return jouer({ ...t, places: planterCamps(t.relief, p), unites, force, graine: g * 41 + 3 }); });
    resumer(`${b.nom} : ${b.camps[0].chef.split(" ")[0]} - ${b.camps[1].chef.split(" ")[0]}`, etats, () => "io");
  }
}
