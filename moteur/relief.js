// Le relief : une altitude continue, en mètres. Aucune case pour le joueur.
// Ce fichier ne dessine rien : il sert au jeu, et servira à l'entraînement sous Node.
// Repère : x vers l'est, y vers le sud, origine en haut à gauche.

import { bruitCouches, suiteHasard } from "./bruit.js";

export const LARGEUR = 1600;
export const HAUTEUR = 1000;
/** Écart entre deux altitudes stockées. Entre elles, on interpole. */
export const PAS = 4;
export const DEMI_LIT = 9; // demi-largeur de l'eau

const COLS = LARGEUR / PAS + 1;
const RANGS = HAUTEUR / PAS + 1;

// La rivière passe par ces points, de l'amont vers l'aval.
const COURS = [
  [-260, 520], [-90, 585], [60, 640], [250, 735], [455, 700], [640, 610], [830, 655],
  [985, 780], [1180, 800], [1370, 730], [1530, 770], [1690, 845], [1850, 880],
];
const EAU_AMONT = 27;
const EAU_AVAL = 17;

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

function tracerCours() {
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

const CRETE = [[800, 150], [960, 215], [1120, 235], [1270, 330], [1430, 370]];

/** Le terrain avant l'eau : une colline, une crête, une vallée, des ondulations. */
function altitudeBrute(x, y, loin, graine) {
  // On déforme les coordonnées pour éviter les formes trop régulières.
  const wx = x + 60 * bruitCouches(x / 340, y / 340, graine + 11, 3);
  const wy = y + 60 * bruitCouches(x / 340, y / 340, graine + 23, 3);

  let h = 30 + 20 * passage(30, 560, loin) + 11 * bruitCouches(x / 380, y / 380, graine + 37, 3);

  // La colline, au nord-ouest : large, avec un sommet arrondi.
  const cx = (wx - 385) / 290, cy = (wy - 300) / 225;
  h += 34 * bosse(Math.sqrt(cx * cx + cy * cy));

  // La crête, au nord-est : pente douce au nord, raide au sud.
  const c = procheDuTrace(CRETE, wx, wy);
  // Aux deux bouts, les versants se rejoignent : sinon la carte aurait une falaise.
  const versant = bosse(Math.abs(c.avance - 0.5) * 2);
  const largeur = 200 + (c.distance > 0 ? -45 : 60) * versant;
  const bouts = 0.72 + 0.28 * bosse(Math.abs(c.avance - 0.5) * 1.6);
  h += 38 * bouts * bosse(Math.abs(c.distance) / largeur);

  // Deux hauteurs modestes au sud de la rivière.
  const ax = (wx - 610) / 230, ay = (wy - 930) / 165;
  h += 26 * bosse(Math.sqrt(ax * ax + ay * ay));
  const bx = (wx - 1330) / 210, by = (wy - 985) / 130;
  h += 22 * bosse(Math.sqrt(bx * bx + by * by));
  return h;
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

// Des bois : centre, demi-largeur, demi-hauteur, en mètres.
const BOIS = [[170, 640, 130, 45], [770, 320, 70, 45], [1040, 915, 160, 60], [135, 130, 110, 80], [1450, 590, 95, 75]];
// Deux gués, là où la rivière passe près de ces points.
const GUES = [[330, 735], [815, 640]];
const LARGEUR_GUE = 24;
export const EAU_PROFONDE = 1.4, EAU_GUE = 0.45;

export function creerRelief({ graine = 216, gouttes = 14000 } = {}) {
  const cours = tracerCours();
  let altitudes = new Float64Array(COLS * RANGS);
  const distances = new Float64Array(COLS * RANGS);
  const avances = new Float64Array(COLS * RANGS);

  for (let r = 0; r < RANGS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, x = c * PAS, y = r * PAS;
      const p = procheDuTrace(cours, x, y);
      distances[i] = p.distance;
      avances[i] = p.avance;
    }
  }
  // La distance brute a un pli au milieu de chaque méandre : on l'arrondit.
  const loin = lisser(distances.map(Math.abs), 14, 2);
  for (let r = 0; r < RANGS; r++) for (let c = 0; c < COLS; c++) {
    altitudes[r * COLS + c] = altitudeBrute(c * PAS, r * PAS, loin[r * COLS + c], graine);
  }

  // L'érosion seule donne des ravines trop profondes : on n'en garde qu'une partie.
  const intact = altitudes.slice();
  eroder(altitudes, graine, gouttes);
  for (let i = 0; i < altitudes.length; i++) altitudes[i] = melanger(intact[i], altitudes[i], 0.45);
  tasser(altitudes, 0.24, 60);
  altitudes = lisser(altitudes, 1, 2);

  // Le lit passe en dernier : l'eau descend toujours vers l'aval.
  for (let i = 0; i < altitudes.length; i++) {
    const d = Math.abs(distances[i]);
    const eau = melanger(EAU_AMONT, EAU_AVAL, avances[i]);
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
  const distanceRiviere = (x, y) => lire(distances, x, y);
  /** 1 au milieu d'un gué, 0 ailleurs. */
  const gues = GUES.map(([x, y]) => cours.reduce((m, p) => ((p[0] - x) ** 2 + (p[1] - y) ** 2 < (m[0] - x) ** 2 + (m[1] - y) ** 2 ? p : m)));
  const gue = (x, y) => {
    let v = 0;
    for (const [gx, gy] of gues) v = Math.max(v, 1 - passage(LARGEUR_GUE * 0.7, LARGEUR_GUE * 1.3, Math.sqrt((x - gx) ** 2 + (y - gy) ** 2)));
    return v;
  };
  const profondeurEau = (x, y) => (dansEau(x, y) ? (gue(x, y) > 0.5 ? EAU_GUE : EAU_PROFONDE) : 0);
  /** 1 sous les arbres, 0 à découvert, avec une lisière irrégulière. */
  const foret = (x, y) => {
    let v = 0;
    for (const [bx, by, l, h] of BOIS) {
      const dx = (x - bx) / l, dy = (y - by) / h, d = dx * dx + dy * dy;
      if (d < 1.9) v = Math.max(v, 1 - passage(0.75, 1.05, Math.sqrt(d) + 0.45 * bruitCouches(x / 45, y / 45, graine + 131, 3)));
    }
    return v;
  };
  /** Altitude du point stocké le plus proche : moins fine, mais bien plus rapide. */
  const hauteurRapide = (x, y) => altitudes[borner(Math.round(y / PAS), 0, RANGS - 1) * COLS + borner(Math.round(x / PAS), 0, COLS - 1)];
  const arbres = new Float32Array(altitudes.length);
  for (let i = 0; i < arbres.length; i++) arbres[i] = foret((i % COLS) * PAS, Math.floor(i / COLS) * PAS);
  const foretRapide = (x, y) => arbres[borner(Math.round(y / PAS), 0, RANGS - 1) * COLS + borner(Math.round(x / PAS), 0, COLS - 1)];
  const dansEau = (x, y) => Math.abs(distanceRiviere(x, y)) < DEMI_LIT;

  return {
    graine, largeur: LARGEUR, hauteur: HAUTEUR, pas: PAS, cols: COLS, rangs: RANGS,
    altitudes, distances, avances, cours, altitude, gradient, pente, distanceRiviere, dansEau,
    gues, gue, profondeurEau, foret, foretRapide, hauteurRapide,
  };
}
