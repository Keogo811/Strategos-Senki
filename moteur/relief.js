// Le relief : une altitude continue, en mètres. Aucune case pour le joueur.
// Ce fichier ne dessine rien : il sert au jeu, et servira à l'entraînement sous Node.
// Repère : x vers l'est, y vers le sud, origine en haut à gauche.

import { bruitCouches, suiteHasard } from "./bruit.js";
import { VALLEE } from "../cartes/index.js";

export const LARGEUR = 1600;
export const HAUTEUR = 1000;
/** Écart entre deux altitudes stockées. Entre elles, on interpole. */
export const PAS = 4;
export const DEMI_LIT = 9; // demi-largeur de l'eau
const SEC = 9999;            // « distance à l'eau » quand il n'y en a pas
const LOIN = 60;             // au-delà, un sentier ne change plus rien

const COLS = LARGEUR / PAS + 1;
const RANGS = HAUTEUR / PAS + 1;

const borner = (v, min, max) => (v < min ? min : v > max ? max : v);
const melanger = (a, b, t) => a + (b - a) * t;
/** 0 avant a, 1 après b, transition douce entre les deux. */
const passage = (a, b, v) => {
  const t = borner((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Bosse douce : 1 au centre, 0 à partir de t = 1. */
const bosse = (t) => (t >= 1 ? 0 : (1 - t * t) * (1 - t * t));

function catmull(p0, p1, p2, p3, t) {
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
    + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
}

function tracerCours(COURS) {
  const points = [];
  for (let i = 1; i < COURS.length - 2; i++) {
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      points.push([0, 1].map((c) => catmull(COURS[i - 1][c], COURS[i][c], COURS[i + 1][c], COURS[i + 2][c], t)));
    }
  }
  points.push(COURS[COURS.length - 2].slice());
  return points;
}

/** Un contour fermé, arrondi. Distance à la rive : négative dans l'eau. */
function tracerRive(lac) {
  const n = lac.length, points = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 10; k++) points.push([0, 1].map((c) => catmull(lac[(i + n - 1) % n][c], lac[i][c], lac[(i + 1) % n][c], lac[(i + 2) % n][c], k / 10)));
  points.push(points[0]);
  return points;
}
function distanceRive(rive, x, y) {
  let dedans = false;
  for (let i = 0; i < rive.length - 1; i++) {
    const [ax, ay] = rive[i], [bx, by] = rive[i + 1];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dedans = !dedans;
  }
  return Math.abs(procheDuTrace(rive, x, y).distance) * (dedans ? -1 : 1);
}

/** Point du segment le plus proche : distance signée (côté de la rive) et avancement de 0 à 1. */
function procheDuTrace(points, x, y) {
  let min = Infinity, signe = 1, avance = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const dx = points[i + 1][0] - ax, dy = points[i + 1][1] - ay;
    const t = borner(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    const ex = x - ax - t * dx, ey = y - ay - t * dy;
    const d2 = ex * ex + ey * ey;
    if (d2 < min) {
      min = d2;
      signe = dx * ey - dy * ex >= 0 ? 1 : -1;
      avance = (i + t) / (points.length - 1);
    }
  }
  return { distance: signe * Math.sqrt(min), avance };
}

/** Le terrain avant l'eau : des hauteurs, des creux, des ondulations. */
function altitudeBrute(x, y, loin, carte) {
  const { graine } = carte;
  // On déforme les coordonnées pour éviter les formes trop régulières.
  const wx = x + 60 * bruitCouches(x / 340, y / 340, graine + 11, 3);
  const wy = y + 60 * bruitCouches(x / 340, y / 340, graine + 23, 3);

  let h = carte.base + carte.versant * passage(30, 560, loin) + carte.ondulation * bruitCouches(x / 380, y / 380, graine + 37, 3);
  for (const [bx, by, rx, ry, montee] of carte.bosses) {
    const cx = (wx - bx) / rx, cy = (wy - by) / ry;
    h += montee * bosse(Math.sqrt(cx * cx + cy * cy));
  }
  for (const { points, montee, largeur: l, raide } of carte.cretes) {
    const c = procheDuTrace(points, wx, wy);
    // Aux deux bouts, les versants se rejoignent : sinon la carte aurait une falaise.
    const versant = raide ? bosse(Math.abs(c.avance - 0.5) * 2) : 0;
    const largeur = l + (c.distance > 0 ? -45 : 60) * versant;
    const bouts = 0.72 + 0.28 * bosse(Math.abs(c.avance - 0.5) * 1.6);
    h += montee * bouts * bosse(Math.abs(c.distance) / largeur);
  }
  // La roche : des arêtes et des ravins, seulement là où la montagne est déjà haute.
  if (carte.rocaille) {
    const arete = 1 - Math.abs(bruitCouches(wx / 130, wy / 130, graine + 301, 4)) * 2;
    h += carte.rocaille * passage(10, 48, h - carte.base) * (arete - 0.35);
  }
  return h;
}

/**
 * Un sentier de montagne : des générations de pieds et de mulets ont adouci la pente. On garde le profil
 * du sol, lissé pour que jamais plus de `raideur` mètres ne montent par mètre, et on pose le chemin dessus.
 * Remplit `pistes` : la distance de chaque point au sentier le plus proche.
 */
function tracerSentiers(h, pistes, sentiers) {
  for (const { points, largeur = 14, raideur = 0.12 } of sentiers) {
    const ligne = tracerCours([points[0], ...points, points[points.length - 1]]), pas = 6, trace = [ligne[0]];
    for (const p of ligne) { const q = trace[trace.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= pas) trace.push(p); }
    let profil = trace.map(([x, y]) => h[borner(Math.round(y / PAS), 0, RANGS - 1) * COLS + borner(Math.round(x / PAS), 0, COLS - 1)]);
    // On entaille, on ne remblaie pas : un chemin de chevriers n'a jamais été construit sur une digue.
    for (let i = 1; i < profil.length; i++) profil[i] = Math.min(profil[i], profil[i - 1] + raideur * pas);
    for (let i = profil.length - 2; i >= 0; i--) profil[i] = Math.min(profil[i], profil[i + 1] + raideur * pas);
    profil = profil.map((_, i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) if (profil[i + k] != null) { s += profil[i + k]; n++; } return s / n; });
    for (let i = 0; i < trace.length; i++) {
      const [px, py] = trace[i], portee = largeur / 2 + 30;
      for (let r = Math.max(0, Math.floor((py - portee) / PAS)); r <= Math.min(RANGS - 1, Math.ceil((py + portee) / PAS)); r++)
        for (let c = Math.max(0, Math.floor((px - portee) / PAS)); c <= Math.min(COLS - 1, Math.ceil((px + portee) / PAS)); c++) {
          const d = Math.hypot(c * PAS - px, r * PAS - py), j = r * COLS + c;
          if (d < pistes.distance[j]) { pistes.distance[j] = d; pistes.sol[j] = profil[i]; pistes.large[j] = largeur; }
        }
    }
  }
  for (let i = 0; i < h.length; i++) if (pistes.distance[i] < LOIN) h[i] = melanger(pistes.sol[i], h[i], passage(pistes.large[i] / 2, pistes.large[i] / 2 + 28, pistes.distance[i]));
}

/** Des gouttes d'eau creusent des ravines et déposent la terre plus bas. */
function eroder(h, graine, gouttes) {
  const hasard = suiteHasard(graine + 777);
  for (let g = 0; g < gouttes; g++) {
    let x = 1 + hasard() * (COLS - 3), y = 1 + hasard() * (RANGS - 3);
    let dx = 0, dy = 0, vitesse = 1, eau = 1, terre = 0;
    for (let pas = 0; pas < 48; pas++) {
      const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy;
      const i = iy * COLS + ix;
      const a = h[i], b = h[i + 1], c = h[i + COLS], d = h[i + COLS + 1];
      const gx = (b - a) * (1 - v) + (d - c) * v;
      const gy = (c - a) * (1 - u) + (d - b) * u;
      dx = dx * 0.25 - gx * 0.75;
      dy = dy * 0.25 - gy * 0.75;
      const n = Math.sqrt(dx * dx + dy * dy);
      if (n < 1e-6) break;
      dx /= n; dy /= n;
      const nx = x + dx, ny = y + dy;
      if (nx < 1 || ny < 1 || nx >= COLS - 2 || ny >= RANGS - 2) break;
      const avant = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
      const jx = Math.floor(nx), jy = Math.floor(ny), p = nx - jx, q = ny - jy, j = jy * COLS + jx;
      const apres = h[j] * (1 - p) * (1 - q) + h[j + 1] * p * (1 - q) + h[j + COLS] * (1 - p) * q + h[j + COLS + 1] * p * q;
      const chute = avant - apres;
      const capacite = Math.max(chute, 0.02) * vitesse * eau * 2.2;
      const echange = chute < 0 ? -Math.min(-chute, terre)
        : terre > capacite ? -(terre - capacite) * 0.25
        : Math.min((capacite - terre) * 0.2, chute);
      terre += echange;
      h[i] -= echange * (1 - u) * (1 - v);
      h[i + 1] -= echange * u * (1 - v);
      h[i + COLS] -= echange * (1 - u) * v;
      h[i + COLS + 1] -= echange * u * v;
      vitesse = Math.sqrt(Math.max(0, vitesse * vitesse + chute * 1.5));
      eau *= 0.97;
      x = nx; y = ny;
    }
  }
}

/** Moyenne avec les points voisins, dans les deux sens. */
function lisser(grille, rayon, tours) {
  let source = grille;
  for (let t = 0; t < tours; t++) {
    for (const [n, m, i, j] of [[RANGS, COLS, COLS, 1], [COLS, RANGS, 1, COLS]]) {
      const sortie = new Float64Array(source.length);
      for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) {
        let somme = 0;
        for (let k = -rayon; k <= rayon; k++) somme += source[a * i + borner(b + k, 0, m - 1) * j];
        sortie[a * i + b * j] = somme / (2 * rayon + 1);
      }
      source = sortie;
    }
  }
  return source;
}

/** La terre trop raide s'éboule : au-delà du talus, elle glisse chez la voisine. */
function tasser(h, talus, tours) {
  const max = talus * PAS;
  for (let t = 0; t < tours; t++) {
    for (let r = 0; r < RANGS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        for (const j of [c < COLS - 1 ? i + 1 : -1, r < RANGS - 1 ? i + COLS : -1]) {
          if (j < 0) continue;
          const ecart = h[i] - h[j];
          const trop = Math.abs(ecart) - max;
          if (trop <= 0) continue;
          const part = (ecart > 0 ? trop : -trop) * 0.25;
          h[i] -= part;
          h[j] += part;
        }
      }
    }
  }
}

/** Lecture lisse d'une grille : bicubique, pour des pentes sans marches. */
function lire(grille, x, y) {
  const gx = borner(x / PAS, 0, COLS - 1), gy = borner(y / PAS, 0, RANGS - 1);
  const ix = Math.min(Math.floor(gx), COLS - 2), iy = Math.min(Math.floor(gy), RANGS - 2);
  const u = gx - ix, v = gy - iy;
  const ligne = (r) => {
    const o = borner(r, 0, RANGS - 1) * COLS;
    return catmull(grille[o + Math.max(ix - 1, 0)], grille[o + ix], grille[o + ix + 1], grille[o + Math.min(ix + 2, COLS - 1)], u);
  };
  return catmull(ligne(iy - 1), ligne(iy), ligne(iy + 1), ligne(iy + 2), v);
}

export const EAU_PROFONDE = 1.4, EAU_GUE = 0.45;

/** Construit le relief d'une carte (voir cartes/). Sans rien préciser : la vallée des deux gués. */
export function creerRelief({ gouttes = 14000, ...choix } = {}) {
  const carte = { ...VALLEE, ...choix }, { graine } = carte;
  const cours = carte.cours ? tracerCours(carte.cours) : null, rive = carte.lac ? tracerRive(carte.lac) : null;
  let altitudes = new Float64Array(COLS * RANGS);
  const distances = new Float64Array(COLS * RANGS).fill(SEC); // au milieu du lit, avec le côté de la rive
  const avances = new Float64Array(COLS * RANGS);
  const bords = new Float64Array(COLS * RANGS).fill(SEC);     // au bord de l'eau la plus proche ; négatif dans l'eau

  for (let r = 0; r < RANGS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, x = c * PAS, y = r * PAS;
      if (cours) {
        const p = procheDuTrace(cours, x, y);
        distances[i] = p.distance;
        avances[i] = p.avance;
        bords[i] = Math.abs(p.distance) - DEMI_LIT;
      }
      if (rive) bords[i] = Math.min(bords[i], distanceRive(rive, x, y));
    }
  }
  // La distance brute a un pli au milieu de chaque méandre : on l'arrondit.
  const loin = cours || rive ? lisser(bords.map((d) => Math.abs(d + DEMI_LIT)), 14, 2) : bords;
  for (let r = 0; r < RANGS; r++) for (let c = 0; c < COLS; c++) {
    altitudes[r * COLS + c] = altitudeBrute(c * PAS, r * PAS, loin[r * COLS + c], carte);
  }

  // L'érosion seule donne des ravines trop profondes : on n'en garde qu'une partie.
  const intact = altitudes.slice();
  eroder(altitudes, graine, gouttes);
  for (let i = 0; i < altitudes.length; i++) altitudes[i] = melanger(intact[i], altitudes[i], 0.45);
  tasser(altitudes, carte.talus ?? 0.24, carte.rocaille ? 220 : 60);
  altitudes = lisser(altitudes, 1, 2);
  // Un sentier, s'il y en a : une distance de plus à connaître, pour marcher, dessiner et planter les arbres.
  let pistes = null;
  if (carte.sentiers?.length) {
    pistes = { distance: new Float64Array(COLS * RANGS).fill(LOIN), sol: new Float64Array(COLS * RANGS), large: new Float64Array(COLS * RANGS) };
    tracerSentiers(altitudes, pistes, carte.sentiers);
    altitudes = lisser(altitudes, 1, 1);
  }

  // Le lit passe en dernier : l'eau descend toujours vers l'aval.
  if (cours || rive) for (let i = 0; i < altitudes.length; i++) {
    const d = Math.max(0, bords[i] + DEMI_LIT);
    const eau = melanger(carte.eaux[0], carte.eaux[1], avances[i]);
    const plaine = eau + 1.6 + 2.2 * passage(20, 130, d);
    const sol = melanger(plaine, Math.max(altitudes[i], plaine), passage(28, 175, d));
    altitudes[i] = melanger(eau - 1.4, sol, passage(DEMI_LIT - 5, DEMI_LIT + 9, d));
  }

  const altitude = (x, y) => lire(altitudes, x, y);
  /** Montée par mètre vers l'est et vers le sud. */
  const gradient = (x, y) => {
    const e = 2;
    const x0 = Math.max(x - e, 0), x1 = Math.min(x + e, LARGEUR);
    const y0 = Math.max(y - e, 0), y1 = Math.min(y + e, HAUTEUR);
    return [
      (altitude(x1, y) - altitude(x0, y)) / (x1 - x0),
      (altitude(x, y1) - altitude(x, y0)) / (y1 - y0),
    ];
  };
  /** Pente la plus forte en ce point : 0,10 = 10 %, soit 10 m de montée pour 100 m. */
  const pente = (x, y) => {
    const [gx, gy] = gradient(x, y);
    return Math.sqrt(gx * gx + gy * gy);
  };
  const distanceRiviere = (x, y) => (cours ? lire(distances, x, y) : SEC);
  /** Distance au bord de l'eau. Négative quand on a les pieds dedans. */
  const bordEau = (x, y) => (rive ? Math.min(lire(bords, x, y), SEC) : Math.abs(distanceRiviere(x, y)) - DEMI_LIT);
  /** 1 au milieu d'un gué, 0 ailleurs. */
  const gues = !cours ? [] : carte.gues.map(([x, y, rayon]) => [...cours.reduce((m, p) => ((p[0] - x) ** 2 + (p[1] - y) ** 2 < (m[0] - x) ** 2 + (m[1] - y) ** 2 ? p : m)), rayon]);
  const gue = (x, y) => {
    let v = 0;
    for (const [gx, gy, rayon] of gues) v = Math.max(v, 1 - passage(rayon * 0.7, rayon * 1.3, Math.sqrt((x - gx) ** 2 + (y - gy) ** 2)));
    return v;
  };
  const profondeurEau = (x, y) => (dansEau(x, y) ? (gue(x, y) > 0.5 ? EAU_GUE : EAU_PROFONDE) : 0);
  /** 1 sous les arbres, 0 à découvert, avec une lisière irrégulière. */
  const tache = (liste, x, y, sel) => {
    let v = 0;
    for (const [bx, by, l, h] of liste) {
      const dx = (x - bx) / l, dy = (y - by) / h, d = dx * dx + dy * dy;
      if (d < 1.9) v = Math.max(v, 1 - passage(0.75, 1.05, Math.sqrt(d) + 0.45 * bruitCouches(x / 45, y / 45, graine + sel, 3)));
    }
    return v;
  };
  /** Distance au milieu du sentier le plus proche, en mètres. */
  const distancePiste = (x, y) => (pistes ? lire(pistes.distance, x, y) : LOIN);
  // On ne plante pas d'arbres sur un chemin.
  const foret = (x, y) => tache(carte.bois, x, y, 131) * (pistes ? passage(8, 17, distancePiste(x, y)) : 1);
  /** 1 dans la boue, 0 sur la terre ferme. */
  const marais = (x, y) => tache(carte.marais, x, y, 157);
  /** Altitude du point stocké le plus proche : moins fine, mais bien plus rapide. */
  const hauteurRapide = (x, y) => altitudes[borner(Math.round(y / PAS), 0, RANGS - 1) * COLS + borner(Math.round(x / PAS), 0, COLS - 1)];
  const arbres = new Float32Array(altitudes.length);
  for (let i = 0; i < arbres.length; i++) arbres[i] = foret((i % COLS) * PAS, Math.floor(i / COLS) * PAS);
  const foretRapide = (x, y) => arbres[borner(Math.round(y / PAS), 0, RANGS - 1) * COLS + borner(Math.round(x / PAS), 0, COLS - 1)];
  const dansEau = (x, y) => bordEau(x, y) < 0;

  return {
    graine, carte, brume: carte.brume, nord: carte.nord, largeur: LARGEUR, hauteur: HAUTEUR, pas: PAS, cols: COLS, rangs: RANGS,
    altitudes, distances, avances, bords, cours, altitude, distancePiste, gradient, pente, distanceRiviere, dansEau,
    gues, gue, profondeurEau, foret, foretRapide, hauteurRapide, marais, bordEau,
  };
}
