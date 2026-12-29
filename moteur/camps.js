// Le camp de chaque armée : les tentes, l'eau, les réserves de javelots, l'endroit où l'on se
// rallie. Le prendre demande du temps, et personne ne le paie avant le tour SUIVANT.
import { distance } from "./geometrie.js";
import { fiche } from "./unites.js";

export const RAYON = 60;           // mètres : dedans, on pille ou on défend
const ABRI = 110;                  // près du camp, on souffle et on se réarme
export const DUREE_PRISE = 90;     // secondes sans personne pour le défendre
export const CHOC_CAMP = 0.13;     // courage perdu d'un coup, au tour suivant
const USURE_CAMP = 0.0004;         // puis petit à petit, par seconde
const RAVITAILLEMENT = 22;         // secondes pour une volée de javelots ou de flèches

export const creerCamps = (places) => Object.fromEntries(["io", "ia"].filter((c) => places[c].camp).map((c) => [c, { x: places[c].camp[0], y: places[c].camp[1], prise: 0, pris: false, tour: null, effet: false }]));

const valide = (u) => !u.fuite && !u.perdue;
export const presDuCamp = (etat, u) => { const c = etat.camps?.[u.camp]; return Boolean(c && !c.pris && distance(u, c) < ABRI); };

/** Au début d'un tour : un camp pris au tour d'avant commence à peser. */
export function payerCamps(etat, noter, tour) {
  for (const [camp, c] of Object.entries(etat.camps ?? {})) {
    if (!c.pris || c.effet) continue;
    c.effet = true;
    for (const u of etat.unites) if (u.camp === camp && valide(u)) u.moral = Math.max(0, u.moral - CHOC_CAMP * fiche(u).trempe);
    noter(tour, { camp, id: `camp-${camp}`, x: c.x, y: c.y }, "nouvelle", "L'armée apprend que son camp est perdu");
  }
}

/** Fait avancer les prises, et ce que le camp apporte à ceux qui sont à côté. */
export function vivreCamps(etat, dt, noter, tour) {
  for (const [camp, c] of Object.entries(etat.camps ?? {})) {
    if (c.pris) {
      if (c.effet) for (const u of etat.unites) if (u.camp === camp && valide(u)) u.moral = Math.max(0, u.moral - USURE_CAMP * dt);
      continue;
    }
    const dedans = etat.unites.filter((u) => valide(u) && distance(u, c) < RAYON + Math.min(30, u.front / 3));
    const pillards = dedans.filter((u) => u.camp !== camp && !u.engage), gardes = dedans.filter((u) => u.camp === camp);
    if (pillards.length && !gardes.length) {
      c.prise += dt / DUREE_PRISE;
      // On pille : les rangs se défont, et une troupe en désordre est une proie.
      for (const u of pillards) u.cohesion = Math.max(0.4, u.cohesion - 0.016 * dt);
      if (c.prise >= 1) {
        Object.assign(c, { prise: 1, pris: true, tour: etat.tour });
        noter(tour, { camp, id: `camp-${camp}`, x: c.x, y: c.y }, "camp", "Le camp est pris");
      }
    } else c.prise = Math.max(0, c.prise - dt / (gardes.length ? 90 : 180));
    for (const u of etat.unites) {
      if (u.camp !== camp || !valide(u) || u.engage || u.vitesse > 0.2 || distance(u, c) > ABRI) continue;
      u.fatigue = Math.max(0, u.fatigue - 0.0015 * dt);
      if (u.coups >= u.coupsDepart) continue;
      u.ravitaille = (u.ravitaille ?? 0) + dt;
      if (u.ravitaille >= RAVITAILLEMENT) { u.ravitaille = 0; u.coups++; }
    }
  }
}
