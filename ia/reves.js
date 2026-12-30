// Rêver : arrêter une bataille, et imaginer la suite avec chacun des quinze plans. C'est lent, mais c'est
// une vraie leçon : on ne sait pas seulement si on a gagné, on sait ce que valait chaque autre choix.
// Sert à l'entraînement (entrainement/rever.js) et à l'école dans le navigateur (jeu/fil-ecole.js).
import { jouerTour } from "../moteur/bataille.js";
import { pertes } from "./recompense.js";
import { appliquerPlan, evaluer, PLANS, rever } from "./regles.js";
import { lireEntree } from "./reseau.js";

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

/** Ce que l'autre fera sans doute ; une fois sur deux, autre chose. Une seule réponse : mieux vaut deux leçons un peu floues qu'une nette. */
export function reponsesDe(instinct, etat, camp, hasard) {
  const p = instinct.devant(etat, camp), sort = hasard(), autre = PLANS[Math.floor(hasard() * 4)];
  return [sort < 0.5 ? PLANS[p.indexOf(Math.max(...p))] : autre];
}

/** Une leçon entière pour les deux élèves, à partir de ce que `camp` voit : { x, io: notes, ia: notes }. */
export const lecon = (etat, camp, instinctAdverse, oeil, hasard, graine) => ({ x: lireEntree(etat, camp, oeil), ...noterPlans(etat, camp, reponsesDe(instinctAdverse, etat, camp === "io" ? "ia" : "io", hasard), oeil, graine) });
