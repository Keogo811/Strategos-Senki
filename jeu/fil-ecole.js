// L'école, dans un fil séparé : le jeu reste fluide pendant que les jumeaux rêvent.
// Deux demandes : { continuer } pour enchaîner les leçons, { revoir } pour rêver d'une bataille déjà jouée.
import { chargerCerveaux } from "../ia/cerveaux.js";
import { appliquerPlan, PLANS } from "../ia/regles.js";
import { Instinct, tirer } from "../ia/reseau.js";
import { lecon } from "../ia/reves.js";
import { bataille, hasardDe } from "../ia/tirage.js";
import { jouerTour } from "../moteur/bataille.js";
import { porteeVue } from "../moteur/meteo.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

// Combien de leçons on garde sous la main, la taille d'un pas, et combien de pas par leçon. Des pas plus grands
// abîmaient ce qu'ils savaient déjà : mesuré avant de choisir.
const MEMOIRE = 400, PAS = 0.02, FOIS = 4;
let c = null, eleves = null, sac = [], actif = false, graine = (Math.random() * 1e9) >>> 0;
const autreDe = (camp) => (camp === "io" ? "ia" : "io");

async function preparer(poids) {
  c ??= await chargerCerveaux();
  if (poids || !eleves) eleves = { io: poids?.io ? new Instinct(poids.io, c.oeil) : c.instinct("io"), ia: poids?.ia ? new Instinct(poids.ia, c.oeil) : c.instinct("ia") };
}

/** Contrôle d'abord, leçon ensuite. Rend, pour chacun, ce que valait son choix de plus qu'un plan au hasard. */
function etudier(l) {
  const bilan = {};
  for (const q of ["io", "ia"]) {
    const p = eleves[q].chances(l.x).p, choix = p.indexOf(Math.max(...p)), moyenne = l[q].reduce((s, v) => s + v, 0) / l[q].length, max = Math.max(...l[q]);
    bilan[q] = { plan: choix, mieux: l[q].indexOf(max), gain: max - l[q][choix], choisi: l[q][choix] - moyenne };
  }
  sac.push({ x: l.x, io: l.io, ia: l.ia });
  if (sac.length > MEMOIRE) sac.shift();
  // Quelques pas sur un mélange de leçons, pour ne pas oublier les anciennes.
  for (const q of ["io", "ia"]) for (let k = 0; k < FOIS; k++) {
    const lot = Array.from({ length: Math.min(16, sac.length) }, (_, i) => (i ? sac[Math.floor(Math.random() * sac.length)] : sac.at(-1)));
    eleves[q].apprendre(lot.map((s) => ({ x: s.x, notes: s[q] })), PAS);
    eleves[q].lecons += k ? 0 : 1;
  }
  return bilan;
}
const poids = () => ({ io: eleves.io.exporter(), ia: eleves.ia.exporter() });
const souffler = () => new Promise((r) => setTimeout(r, 0));

/** Des batailles tirées au sort, une leçon par bataille, jusqu'à ce qu'on dise stop. */
async function continuer() {
  while (actif) {
    const { h, etat } = bataille(graine++), effets = creerEffets(etat.relief, () => porteeVue(etat)), quand = 3 * Math.floor(h() * 4), plans = {};
    etat.leger = true;
    while (actif && !etat.fin && etat.tour <= quand) {
      const vus = { io: etatConnu(etat, "io", effets), ia: etatConnu(etat, "ia", effets) }, ordres = new Map();
      if (etat.tour === quand) {
        const camp = h() < 0.5 ? "io" : "ia", l = lecon(vus[camp], camp, eleves[autreDe(camp)], c.oeil, h, graine);
        if (actif) postMessage({ lecon: etudier(l), poids: poids(), carte: etat.relief.carte.nom });
        break;
      }
      if (etat.tour % 3 === 0) for (const k of ["io", "ia"]) plans[k] = PLANS[h() < 0.25 ? Math.floor(h() * PLANS.length) : tirer(eleves[k].devant(vus[k], k), h)];
      for (const k of ["io", "ia"]) for (const [id, o] of appliquerPlan(vus[k], k, plans[k])) ordres.set(id, o);
      jouerTour(etat, ordres);
    }
    await souffler();
  }
}

/** Chacun reprend trois moments de la bataille qu'on vient de voir, et cherche ce qu'il aurait dû faire. */
async function revoir({ carte, moments }) {
  const relief = creerRelief(carte), h = hasardDe(graine++), dits = [];
  for (const { camp, qui, etat, tour } of moments) {
    const complet = { ...etat, relief }, l = lecon(etatConnu(complet, camp, creerEffets(relief, () => porteeVue(complet))), camp, eleves[qui === "io" ? "ia" : "io"], c.oeil, h, graine), b = etudier(l)[qui];
    dits.push({ qui, tour, mieux: PLANS[b.mieux].nom, gain: b.gain });
    postMessage({ reve: { fait: dits.length, sur: moments.length } });
    await souffler();
  }
  postMessage({ revu: dits, poids: poids() });
}

onmessage = async ({ data }) => {
  try {
    if (data.stop) { actif = false; return; }
    await preparer(data.poids);
    if (data.continuer && !actif) { actif = true; await continuer(); }
    if (data.revoir) await revoir(data.revoir);
  } catch (e) { actif = false; postMessage({ panne: e.message }); }
};
