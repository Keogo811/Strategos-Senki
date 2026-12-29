// Le grade du général : plus il est expérimenté, plus ses ordres partent vite.
// Un tour, c'est le temps qui passe avant de pouvoir changer d'avis. Les durées sont
// de l'équilibrage ; les noms viennent des sources (voir SOURCES.md).

import { fiche } from "./unites.js";
import { GENERAL, generalDe, generalMort } from "./general.js";

export const GRADES = [
  { cle: 1, duree: 300, reaction: 45, noms: { grec: "Lochagos", rome: "Centurion", perse: "Dathapati", carthage: "Chef de bande" }, sens: { grec: "chef de compagnie", rome: "chef de centurie", perse: "chef de dix", carthage: "chef d'une troupe de son peuple" } },
  { cle: 2, duree: 240, reaction: 32, noms: { grec: "Taxiarque", rome: "Tribun militaire", perse: "Thatapati", carthage: "Capitaine" }, sens: { grec: "chef de régiment", rome: "officier de légion", perse: "chef de cent", carthage: "chef de plusieurs bandes" } },
  { cle: 3, duree: 180, reaction: 20, noms: { grec: "Polémarque", rome: "Légat", perse: "Hazarapati", carthage: "Lieutenant" }, sens: { grec: "chef de guerre", rome: "chef de légion", perse: "chef de mille", carthage: "chef d'une aile, comme Hasdrubal ou Maharbal" } },
  { cle: 4, duree: 120, reaction: 10, noms: { grec: "Stratège", rome: "Consul", perse: "Baivarapati", carthage: "Rab mahanet" }, sens: { grec: "général", rome: "chef de l'armée", perse: "chef de dix mille", carthage: "chef de l'armée, en punique" } },
];
export const grade = (cle) => GRADES.find((g) => g.cle === cle) ?? GRADES[3];

export const VITESSE_MESSAGER = 6; // m/s : un cavalier au galop sur un terrain encombré
export const SANS_GENERAL = 60; // secondes de plus quand le général a fui

/** Le temps, en secondes, avant que l'ordre donné par le général atteigne la troupe. */
export function delaiOrdre(etat, u) {
  // Avant le premier tour, les ordres font partie du plan : tout le monde les connaît.
  if (etat.tour === 0) return 0;
  const g = grade(etat.grade);
  const chef = generalDe(etat, u.camp), comprendre = g.reaction * fiche(u).reaction; // des vétérans se mettent en marche plus vite
  if (!chef) return generalMort(etat, u.camp) ? comprendre + GENERAL.lieutenant : 0;
  if (chef === u && !u.fuite) return comprendre / 3;
  if (chef.fuite || chef.perdue) return comprendre + SANS_GENERAL;
  const dx = chef.x - u.x, dy = chef.y - u.y;
  return comprendre + Math.sqrt(dx * dx + dy * dy) / VITESSE_MESSAGER;
}
