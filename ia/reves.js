// Rêver : arrêter une bataille, et imaginer la suite avec chacun des quinze plans. C'est lent, mais c'est
// une vraie leçon : on ne sait pas seulement si on a gagné, on sait ce que valait chaque autre choix.
// Sert à l'entraînement (entrainement/rever.js) et à l'école dans le navigateur (jeu/fil-ecole.js).
import { jouerTour } from "../moteur/bataille.js";
import { pertes } from "./recompense.js";
import { appliquerPlan, evaluer, PLANS, rever } from "./regles.js";
import { lireSituation } from "./traits.js";

const PAS = 120, LOIN = 5; // dix minutes de bataille, un ordre toutes les deux minutes

/** La note de chaque plan pour `camp`, vue par Io et par Ia : { io: [15], ia: [15] }. */
export function noterPlans(etat, camp, reponses, oeil, graine = 1) {
  const autre = camp === "io" ? "ia" : "io", notes = { io: [], ia: [] }, avant = { sien: pertes(etat, camp), sen: pertes(etat, autre) };
  for (const plan of PLANS) {
    let io = 0, ia = 0;
    for (const [r, reponse] of reponses.entries()) {
      const reve = rever(etat, camp, PAS, graine + r * 77);
      for (let k = 0; k < LOIN && !reve.fin; k++) jouerTour(reve, new Map([...appliquerPlan(reve, camp, plan), ...appliquerPlan(reve, autre, reponse)]));
      // Gagner compte pour les deux. Ensuite Io compte ses hommes, et Ia ceux d'en face.
      const v = reve.fin ? (reve.fin.vainqueur === camp ? 1 : reve.fin.vainqueur ? 0 : 0.35) : 0.75 * oeil.juger(reve, camp) + 0.25 * evaluer(reve, camp);
      io += (0.8 * v + 0.2 * (1 - Math.min(1, (pertes(reve, camp) - avant.sien) / 0.3))) / reponses.length;
      ia += (0.8 * v + 0.2 * Math.min(1, (pertes(reve, autre) - avant.sen) / 0.3)) / reponses.length;
    }
    notes.io.push(io); notes.ia.push(ia);
  }
  return notes;
}

/** Les notes deviennent des chances : le meilleur rêve est le plus probable, les presque aussi bons aussi. */
export const NETTETE = 0.05;
export function cible(notes) {
  const max = Math.max(...notes), p = notes.map((v) => Math.exp((v - max) / NETTETE)), s = p.reduce((a, v) => a + v, 0);
  return Float32Array.from(p, (v) => v / s);
}

/** Ce que l'autre fera sans doute, et ce qu'il pourrait faire d'autre. */
export function reponsesDe(instinct, etat, camp, hasard) {
  const p = instinct.devant(etat, camp), probable = PLANS[p.indexOf(Math.max(...p))];
  return [...new Set([probable, PLANS[Math.floor(hasard() * 4)]])];
}

/** Une leçon entière pour les deux élèves, à partir de ce que `camp` voit : { x, io: notes, ia: notes }. */
export const lecon = (etat, camp, instinctAdverse, oeil, hasard, graine) => ({ x: lireSituation(etat, camp), ...noterPlans(etat, camp, reponsesDe(instinctAdverse, etat, camp === "io" ? "ia" : "io", hasard), oeil, graine) });
