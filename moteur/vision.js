// Ce que chaque camp voit. La même règle vaut pour Io et pour Ia.
import { fiche } from "./unites.js";

/** Les identifiants ennemis visibles par `camp`. Sans brouillard, on voit tout. */
export function ennemisVisibles(unites, camp, effets, brouillard = true) {
  const vus = new Set();
  const mes = unites.filter((u) => u.camp === camp && !u.fuite && !u.perdue);
  for (const v of unites) {
    if (v.camp === camp || v.perdue) continue;
    if (!brouillard || !effets?.voit || mes.some((u) => effets.voit(u, v))) vus.add(v.id);
  }
  return vus;
}

/** L'état tel qu'un général le connaît : ses troupes, et les ennemis qu'elles voient. */
export function etatConnu(etat, camp, effets) {
  const vus = ennemisVisibles(etat.unites, camp, effets, etat.brouillard);
  // Voir une troupe, ce n'est pas lire les ordres de son général.
  const cacher = (u) => ({ ...u, ordre: null, attente: null, reflexe: null, consignes: [], rupture: null });
  return { ...etat, rapports: [], unites: etat.unites.filter((u) => u.camp === camp || vus.has(u.id)).map((u) => (u.camp === camp ? u : cacher(u))) };
}

/** Grille de ce que voit un camp : 1 = vu, 0 = caché. Sert à l'ombre sur la carte. */
export function grilleVisible(unites, camp, effets, relief, pas = 20) {
  const mes = unites.filter((u) => u.camp === camp && !u.fuite && !u.perdue);
  const cols = Math.ceil(relief.largeur / pas), rangs = Math.ceil(relief.hauteur / pas);
  const vu = new Uint8Array(cols * rangs);
  for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
    const x = (c + 0.5) * pas, y = (r + 0.5) * pas;
    if (mes.some((u) => effets.voitPoint(u.x, u.y, x, y, fiche(u).montee ? 2.4 : 1.7))) vu[r * cols + c] = 1;
  }
  return { vu, cols, rangs, pas };
}
