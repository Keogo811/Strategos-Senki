// Une bataille tirée au sort : une carte, deux armées, un ciel, parfois un mur. Sert à entraîner les
// réseaux (entrainement/), à les mesurer, et à l'école des jumeaux dans le navigateur.
import { ARMEES } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { carteAuHasard, CARTES, LIBRES } from "../cartes/index.js";
import { armees, armeesBataille, assecher, planterCamps, profil, reglesBataille } from "../moteur/armees.js";
import { creerBataille } from "../moteur/bataille.js";
import { METEOS } from "../moteur/meteo.js";
import { construire } from "../moteur/ouvrages.js";
import { creerRelief } from "../moteur/relief.js";

export const hasardDe = (graine) => { let e = (graine * 2654435761) >>> 0; return () => { e = (e + 0x6d2b79f5) >>> 0; let t = Math.imul(e ^ (e >>> 15), e | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const reliefs = new Map();
export function reliefDe(carte) {
  if (carte.cle === "hasard") return creerRelief(carte);
  if (!reliefs.has(carte.cle)) reliefs.set(carte.cle, creerRelief(carte));
  return reliefs.get(carte.cle);
}

/** Une bataille prête à jouer, tirée au sort. Une sur cinq vient de l'histoire. */
export function bataille(graine) {
  const h = hasardDe(graine), un = (l) => l[Math.floor(h() * l.length)];
  if (h() < 0.2) {
    const b = un(Object.values(BATAILLES)), mien = h() < 0.5 ? 0 : 1, relief = reliefDe(CARTES[b.carte]), a = armeesBataille(b, mien);
    return { h, etat: creerBataille({ relief, ...a, unites: assecher(a.unites, relief, a.places), graine, grade: 3, brouillard: h() < 0.7, ...reglesBataille(b, mien) }) };
  }
  const relief = reliefDe(h() < 0.35 ? carteAuHasard(graine) : CARTES[un(LIBRES)]), places = planterCamps(relief), io = un(ARMEES), ia = un(ARMEES);
  const q = () => ({ experience: Math.floor(h() * 3) - 1, materiel: Math.floor(h() * 3) - 1 }), meteo = h() < 0.3 ? { cle: un(Object.keys(METEOS)), pour: un(["io", "ia"]) } : null;
  const mur = h() < 0.12 ? un(["io", "ia"]) : null, x = mur === "io" ? 610 : 980;
  const ouvrages = mur ? [...construire(un(["palissade", "barricade", "rempart"]), mur, [[x, 220 + 150 * h()], [x, 640 + 150 * h()]]), ...(h() < 0.5 ? construire("fosse", mur, [[x + (mur === "io" ? 16 : -16), 250], [x + (mur === "io" ? 16 : -16), 760]]) : [])] : [];
  const unites = assecher(armees({ io, ia }, places, { io: profil(io, q()), ia: profil(ia, q()) }), relief, places);
  return { h, etat: creerBataille({ relief, places, unites, graine, grade: 3, brouillard: h() < 0.7, meteo, ouvrages }) };
}
