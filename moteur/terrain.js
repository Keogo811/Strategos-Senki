// Ce que le terrain fait aux hommes. Pas de « bonus de colline » : la pente ralentit,
// fatigue, désaligne et donne ou retire de l'allonge.

import { borner, distance } from "./geometrie.js";
import { fiche } from "./unites.js";

const EAU_FORTE = 0.8; // au-delà, on ne passe plus en ordre

/** Allure en pente d'après la formule de Tobler (1993), ramenée à 1 sur le plat. */
export const allurePente = (s) => Math.exp(-3.5 * Math.abs(s + 0.05) + 0.175);

const BOIS = { lourde: 0.55, archers: 0.6, legere: 0.85, cavalerie: 0.4 }; // part de l'allure gardée sous les arbres
const BOUE = { lourde: 0.5, archers: 0.55, legere: 0.75, cavalerie: 0.35 }; // et dans un marais

/** `portee` : jusqu'où l'on voit, si le temps qu'il fait compte (voir meteo.js). */
export function creerEffets(relief, portee = () => relief.brume) {
  /** Trois points de la ligne : la gauche, le centre, la droite. */
  const points = (u) => [-1, 0, 1].map((k) => [u.x - Math.sin(u.cap) * k * u.front * 0.35, u.y + Math.cos(u.cap) * k * u.front * 0.35]);

  /** La ligne avance au pas de son aile la plus gênée. */
  function freinSol(u, direction) {
    const c = Math.cos(direction), s = Math.sin(direction), t = fiche(u);
    // Sur un sentier, on ne marche pas en ligne : on s'étire en colonne, et seul compte le sol du chemin.
    const colonne = !u.engage && relief.distancePiste?.(u.x, u.y) < 18;
    let pire = 1, montee = 0, travers = 0, bois = 0, eau = 0, boue = 0;
    for (const [x, y] of colonne ? [[u.x, u.y]] : points(u)) {
      const [gx, gy] = relief.gradient(x, y);
      const le_long = gx * c + gy * s, cote = colonne ? 0 : Math.abs(-gx * s + gy * c);
      const p = relief.profondeurEau(x, y), f = relief.foret(x, y), b = relief.marais(x, y);
      let v = allurePente(t.montee ? le_long * 1.25 : le_long);
      if (f > 0.5) v *= BOIS[u.type];
      if (p > 0.1) v *= p > EAU_FORTE ? 0.25 : 0.6;
      if (b > 0.5) v *= BOUE[u.type];
      if (v < pire) pire = v;
      montee = Math.max(montee, le_long); travers = Math.max(travers, cote);
      bois = Math.max(bois, f); eau = Math.max(eau, p); boue = Math.max(boue, b);
    }
    // Gardé pour la suite du calcul : l'effort demandé et les rangs qui se défont.
    u.effort = 1 + 6 * Math.max(0, montee) + (bois > 0.5 ? 0.4 : 0) + (eau > 0.1 ? 1 : 0) + (boue > 0.5 ? 1.2 : 0);
    const serre = t.serree ? 1 : 0.3;
    u.derange = serre * (0.03 * Math.max(0, travers - 0.08) + 0.012 * Math.max(0, montee - 0.12)
      + (bois > 0.5 ? 0.006 : 0) + (eau > EAU_FORTE ? 0.014 : eau > 0.1 ? 0.004 : 0) + (boue > 0.5 ? 0.006 : 0));
    return pire;
  }

  /** Frapper vers le bas porte mieux, frapper vers le haut fatigue et déséquilibre. */
  function avantageHauteur(u, contre) {
    const d = Math.max(distance(u, contre), 8);
    return 1 + borner(((relief.altitude(u.x, u.y) - relief.altitude(contre.x, contre.y)) / d) * 1.6, -0.4, 0.4);
  }

  /** Un javelot lancé d'en haut va plus loin, d'environ autant de mètres que la hauteur. */
  function avantagePortee(u, cible) {
    if (!cible) return 1;
    const { portee } = fiche(u).tir;
    return borner((portee + relief.altitude(u.x, u.y) - relief.altitude(cible.x, cible.y)) / portee, 0.6, 1.5);
  }

  /** Les troncs arrêtent une partie des javelots. */
  const abri = (u) => (relief.foret(u.x, u.y) > 0.5 ? 0.5 : 1);

  /** Voit-on ce point ? Une crête ou un bois entre les deux cache tout. */
  function voitPoint(x0, y0, x1, y1, oeil = 1.7) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy);
    if (d > portee()) return false;
    const n = Math.floor(d / 10);
    const h0 = relief.hauteurRapide(x0, y0) + oeil, h1 = relief.hauteurRapide(x1, y1) + 1.7;
    let arbres = 0;
    for (let i = 1; i <= n; i++) {
      const k = i / (n + 1), x = x0 + dx * k, y = y0 + dy * k;
      if (relief.hauteurRapide(x, y) > h0 + (h1 - h0) * k) return false;
      if ((relief.foretRapide ?? relief.foret)(x, y) > 0.5 && (arbres += 10) > 35) return false;
    }
    return true;
  }
  const voit = (u, v) => voitPoint(u.x, u.y, v.x, v.y, fiche(u).montee ? 2.4 : 1.7);

  return { freinSol, avantageHauteur, avantagePortee, abri, voitPoint, voit };
}
