// La bataille avance par petits pas fixes. Un tour est calculé d'un bloc,
// et chaque position est enregistrée : l'affichage ne fait que relire le film.

import { bouger, ecarterAllies } from "./mouvement.js";

export const PAS_TEMPS = 0.5;       // secondes
export const DUREE_TOUR = 120;      // secondes simulées ; à fixer après l'arc 3

export function creerBataille({ relief, unites, dureeTour = DUREE_TOUR }) {
  return { relief, unites, dureeTour, tour: 0, temps: 0 };
}

function creerMonde(etat) {
  const parId = new Map(etat.unites.map((u) => [u.id, u]));
  return { relief: etat.relief, unites: etat.unites, trouver: (id) => parId.get(id) ?? null };
}

export function copierOrdre(o) {
  return o && { ...o, chemin: o.chemin?.map((p) => [...p]), etape: o.etape ?? 0, fini: Boolean(o.fini) };
}

const pose = (u) => ({ id: u.id, x: u.x, y: u.y, cap: u.cap, vitesse: u.vitesse, effectif: u.effectif });

/** Joue un tour entier. `ordres` : Map identifiant -> ordre. Sans nouvel ordre, l'ancien continue. */
export function jouerTour(etat, ordres = new Map()) {
  const monde = creerMonde(etat);
  for (const u of etat.unites) {
    if (ordres.has(u.id)) u.ordre = copierOrdre(ordres.get(u.id));
  }
  const images = [etat.unites.map(pose)];
  for (let t = 0; t < etat.dureeTour; t += PAS_TEMPS) {
    for (const u of etat.unites) bouger(u, PAS_TEMPS, monde);
    ecarterAllies(etat.unites, PAS_TEMPS);
    images.push(etat.unites.map(pose));
  }
  etat.tour++;
  etat.temps += etat.dureeTour;
  for (const u of etat.unites) { u.vitesse = 0; if (u.ordre?.fini) u.ordre = null; }
  return { images, pas: PAS_TEMPS };
}

/** Où sera cette unité à la fin du tour, si rien ne la gêne ? Sert au fantôme de l'interface. */
export function projeter(etat, unite, ordre) {
  const copie = { ...unite, ordre: copierOrdre(ordre) };
  const monde = creerMonde(etat);
  const trace = [[copie.x, copie.y]];
  for (let t = 0; t < etat.dureeTour; t++) {
    bouger(copie, 1, monde);
    if (t % 4 === 3) trace.push([copie.x, copie.y]);
  }
  trace.push([copie.x, copie.y]);
  return { unite: copie, trace, fini: Boolean(copie.ordre?.fini) };
}
