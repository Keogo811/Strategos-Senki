// Peint le relief une seule fois, dans une image. Ne modifie jamais le moteur.
import { bruit, bruitCouches, hasardCase } from "../moteur/bruit.js";
import { DEMI_LIT } from "../moteur/relief.js";

export const FINESSE = 1.25; // pixels par mètre

// La lumière vient toujours du haut à gauche de l'ÉCRAN, comme sur les cartes anciennes :
// éclairé par en bas, l'œil inverse les creux et les bosses. Quand la carte tourne,
// on la repeint donc avec une lumière tournée d'autant.
let LUMIERE, APPOINT;
function eclairer(angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const tourner = ([x, y, z]) => normaliser([x * c + y * s, -x * s + y * c, z]);
  LUMIERE = tourner([-0.62, -0.55, 0.62]);
  APPOINT = tourner([-0.9, 0.3, 0.7]);
}
const EXAGERATION = 3.6; // pour l'ombrage seulement, pas pour les calculs du jeu. Une vraie montagne en demande moins.

// Cinq climats : l'herbe des vallées, l'été grec, la plaine brûlée du mois d'août, la neige et le sable.
// `arbres` : les houppiers et leur touche de lumière ; `nu` : le sol raide ; `rides` : le vent sur le sable.
const CLIMATS = {
  vert: { PRE: [104, 116, 66], HERBE: [141, 139, 82], PAILLE: [184, 163, 106] },
  sec: { PRE: [126, 126, 72], HERBE: [163, 149, 90], PAILLE: [193, 168, 110] },
  aride: { PRE: [166, 148, 92], HERBE: [190, 164, 106], PAILLE: [205, 178, 120] },
  neige: { PRE: [176, 184, 186], HERBE: [204, 210, 212], PAILLE: [224, 228, 230], nu: [142, 136, 130], boue: [150, 156, 156], arbres: ["#3c4a3c", "#46543f", "#39473d", "#4a5546"], touche: "rgba(232,238,242,.72)", sousBois: [120, 130, 128] },
  desert: { PRE: [196, 166, 112], HERBE: [212, 182, 126], PAILLE: [226, 198, 142], nu: [186, 146, 98], arbres: ["#5c6b34", "#66743a", "#53622f", "#6d7a40"], touche: "rgba(186,190,108,.5)", sousBois: [138, 130, 74], rides: 1 },
};
const BOUE = [96, 92, 62];
const ROCHE = [167, 148, 119];
const TERRE = [122, 92, 62];
const BERGE = [176, 157, 114];
const EAU_BORD = [96, 122, 112];
const EAU_FOND = [44, 74, 80];
const ENCRE = [58, 38, 26];

function normaliser([x, y, z]) {
  const n = Math.sqrt(x * x + y * y + z * z);
  return [x / n, y / n, z / n];
}
const borner = (v, a, b) => (v < a ? a : v > b ? b : v);
const passage = (a, b, v) => { const t = borner((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function teinter(c, cible, t) {
  c[0] += (cible[0] - c[0]) * t; c[1] += (cible[1] - c[1]) * t; c[2] += (cible[2] - c[2]) * t;
}

/** Ombre portée : on remonte vers le soleil et on cherche ce qui le cache. */
function ombresPortees({ altitudes: h, cols, rangs, pas, carte: { soleil = 0.2 } }) {
  const sortie = new Float32Array(cols * rangs);
  const n = Math.sqrt(LUMIERE[0] ** 2 + LUMIERE[1] ** 2);
  const dx = LUMIERE[0] / n, dy = LUMIERE[1] / n;
  for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
    let ombre = 0;
    for (let k = 2; k < 60; k++) {
      const x = Math.round(c + dx * k), y = Math.round(r + dy * k);
      if (x < 0 || y < 0 || x >= cols || y >= rangs) break;
      const depasse = h[y * cols + x] - h[r * cols + c] - k * pas * soleil;
      if (depasse > 0) ombre = Math.max(ombre, Math.min(1, depasse / 7));
    }
    sortie[r * cols + c] = ombre;
  }
  return sortie;
}

/** Moyenne autour de chaque point : ce qui est plus haut s'éclaire, les creux s'assombrissent. */
function flouter(h, cols, rangs, rayon) {
  const passe = (src, n, m, i, j) => {
    const dst = new Float32Array(src.length);
    for (let a = 0; a < n; a++) {
      let somme = 0;
      for (let k = -rayon; k <= rayon; k++) somme += src[a * i + borner(k, 0, m - 1) * j];
      for (let b = 0; b < m; b++) {
        dst[a * i + b * j] = somme / (2 * rayon + 1);
        somme += src[a * i + borner(b + rayon + 1, 0, m - 1) * j] - src[a * i + borner(b - rayon, 0, m - 1) * j];
      }
    }
    return dst;
  };
  let s = Float32Array.from(h);
  for (let t = 0; t < 2; t++) s = passe(passe(s, rangs, cols, cols, 1), cols, rangs, 1, cols);
  return s;
}

function lireGrille(g, cols, rangs, x, y) {
  const ix = Math.min(Math.floor(x), cols - 2), iy = Math.min(Math.floor(y), rangs - 2);
  const u = x - ix, v = y - iy, i = iy * cols + ix;
  return (g[i] * (1 - u) + g[i + 1] * u) * (1 - v) + (g[i + cols] * (1 - u) + g[i + cols + 1] * u) * v;
}

/** Peint la carte pour une vue tournée de `angle`. Marche dans un fil séparé, sans page. */
export function peindreRelief(relief, angle = 0) {
  eclairer(angle);
  const L = Math.round(relief.largeur * FINESSE), H = Math.round(relief.hauteur * FINESSE);
  const { cols, rangs, pas, graine } = relief;
  const { PRE, HERBE, PAILLE, nu = null, boue: vase = BOUE, sousBois = [58, 66, 38], rides = 0 } = CLIMATS[relief.carte.climat] ?? CLIMATS.vert;
  const exagere = relief.carte.exageration ?? EXAGERATION, plume = relief.carte.plume ?? 1;
  const h = new Float32Array(L * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) h[y * L + x] = relief.altitude((x + 0.5) / FINESSE, (y + 0.5) / FINESSE);

  // Une pente rocheuse n'est pas lisse : des arêtes et des fissures, pour la lumière seulement.
  const roc = relief.carte.rocaille ? new Float32Array(L * H) : null;
  if (roc) for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const mx = (x + 0.5) / FINESSE, my = (y + 0.5) / FINESSE, i = y * L + x;
    const raide = passage(0.13, 0.32, relief.pente(mx, my)) * passage(9, 18, relief.distancePiste(mx, my));
    if (!raide) continue;
    const vx = mx + 14 * bruitCouches(mx / 50, my / 50, graine + 321, 3), vy = my + 14 * bruitCouches(mx / 50, my / 50, graine + 323, 3);
    const arete = (e, sel, n) => 1 - Math.abs(bruitCouches(vx / e, vy / e, graine + sel, n)) * 2.4;
    roc[i] = raide * (4.2 * arete(46, 325, 3) + 1.5 * arete(15, 327, 2));
    h[i] += roc[i];
  }

  const gx = new Float32Array(L * H), gy = new Float32Array(L * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const x0 = Math.max(x - 1, 0), x1 = Math.min(x + 1, L - 1), y0 = Math.max(y - 1, 0), y1 = Math.min(y + 1, H - 1);
    gx[y * L + x] = (h[y * L + x1] - h[y * L + x0]) / (x1 - x0) * FINESSE;
    gy[y * L + x] = (h[y1 * L + x] - h[y0 * L + x]) / (y1 - y0) * FINESSE;
  }

  const ombres = flouter(ombresPortees(relief), cols, rangs, 2);
  const moyenne = flouter(relief.altitudes, cols, rangs, 11);

  // Un grain fin, étiré ensuite dans le sens de la pente : des coups de plume.
  const grain = new Float32Array(L * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) grain[y * L + x] = hasardCase(x >> 1, y >> 1, graine + 5);

  const toile = new OffscreenCanvas(L, H);
  const ctx = toile.getContext("2d");
  const image = ctx.createImageData(L, H);
  const px = image.data;
  const c = [0, 0, 0];

  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x;
    const mx = (x + 0.5) / FINESSE, my = (y + 0.5) / FINESSE;
    const cg = mx / pas, rg = my / pas;
    const alt = h[i] - (roc?.[i] ?? 0), sx = gx[i], sy = gy[i];
    const pente = Math.sqrt(sx * sx + sy * sy);
    const eau = Math.max(0, lireGrille(relief.bords, cols, rangs, cg, rg) + DEMI_LIT); // 0 : au large, DEMI_LIT : la rive
    const riviere = Math.abs(lireGrille(relief.distances, cols, rangs, cg, rg)) < DEMI_LIT + 12;

    // Le sol : prés humides en bas, herbe sèche en haut, terre et roche dans les pentes.
    const tache = bruitCouches(mx / 90, my / 90, graine + 61, 4);
    const haut = alt + tache * 14;
    c[0] = PRE[0]; c[1] = PRE[1]; c[2] = PRE[2];
    teinter(c, HERBE, passage(26, 46, haut));
    teinter(c, PAILLE, passage(42, 78, haut));
    teinter(c, nu ?? TERRE, 0.45 * passage(0.16, 0.34, pente + tache * 0.05));
    teinter(c, nu ?? ROCHE, 0.6 * passage(0.24, 0.42, pente + tache * 0.1));
    teinter(c, PRE, 0.4 * (1 - passage(15, 110, eau + tache * 40)));
    // Dans la montagne, le maquis tient partout où la roche laisse un peu de terre.
    if (roc) {
      const maquis = passage(-0.06, 0.26, bruitCouches(mx / 34, my / 34, graine + 331, 4)) * passage(0.05, 0.14, pente) * (1 - passage(0.42, 0.95, pente));
      teinter(c, [96, 104, 56], 0.6 * maquis);
      teinter(c, [56, 66, 36], 0.72 * passage(0.3, 0.7, maquis) * passage(0.14, 0.3, bruitCouches(mx / 6.5, my / 6.5, graine + 333, 3)));
    }

    // Les coups de plume suivent la pente, plus marqués quand elle est raide.
    let trait = 0;
    if (pente > 0.025) {
      const dx = sx / pente, dy = sy / pente;
      for (let k = -6; k <= 6; k++) {
        const ax = borner(Math.round(x + dx * k * 1.5), 0, L - 1), ay = borner(Math.round(y + dy * k * 1.5), 0, H - 1);
        trait += grain[ay * L + ax];
      }
      trait = (trait / 13 - 0.5) * 3.2 * passage(0.025, 0.24, pente);
    }
    const herbe = (bruit(mx / 1.7, my / 3.4, graine + 71) * 0.5 + tache * 0.7) * 0.055;

    // Lumière principale, lumière d'appoint, ombre portée, creux et bosses.
    const nx = -sx * exagere, ny = -sy * exagere, n = Math.sqrt(nx * nx + ny * ny + 1);
    const direct = Math.max(0, (nx * LUMIERE[0] + ny * LUMIERE[1] + LUMIERE[2]) / n) / LUMIERE[2];
    const doux = Math.max(0, (nx * APPOINT[0] + ny * APPOINT[1] + APPOINT[2]) / n) / APPOINT[2];
    const ombre = lireGrille(ombres, cols, rangs, cg, rg);
    const bosse = borner((alt - lireGrille(moyenne, cols, rangs, cg, rg)) / 9, -1, 1);
    let clair = 0.2 + 0.56 * direct * (1 - 0.5 * ombre) + 0.24 * doux;
    clair *= 1 + 0.13 * bosse + herbe + trait * 0.34 * plume;
    // Le vent dessine des rides en travers des dunes.
    if (rides) clair *= 1 + 0.05 * rides * Math.sin((mx * 0.86 + my * 0.5) / 2.3 + 5 * bruitCouches(mx / 60, my / 60, graine + 207, 3)) * passage(DEMI_LIT + 6, DEMI_LIT + 60, eau);

    // Le sol d'un bois est sombre, même entre les arbres.
    const bois = relief.foret(mx, my);
    if (bois) { teinter(c, sousBois, 0.55 * bois); clair *= 1 - 0.2 * bois; }

    // Le sentier : de la terre battue et des cailloux clairs, un bord d'ombre du côté du talus.
    const piste = relief.distancePiste(mx, my) + bruit(mx / 9, my / 9, graine + 311) * 1.6;
    if (piste < 14) {
      const sol = 1 - passage(3.4, 5.6, piste);
      teinter(c, bruit(mx / 1.8, my / 1.8, graine + 313) > 0.25 ? [214, 192, 146] : [188, 160, 114], 0.86 * sol);
      clair += (1.02 - clair) * 0.72 * sol;
      clair *= 1 - 0.2 * (1 - passage(0, 1.6, Math.abs(piste - 5.4)));
    }

    // Le marais : de la boue sombre, des flaques qui brillent, des touffes de roseaux.
    const boue = relief.marais(mx, my);
    if (boue) {
      teinter(c, vase, 0.72 * boue);
      const flaque = passage(0.12, 0.3, bruitCouches(mx / 26, my / 15, graine + 171, 3)) * boue;
      teinter(c, [104, 124, 116], 0.8 * flaque);
      clair += (0.95 - clair) * 0.5 * boue;
      if (!flaque && bruit(mx / 2.1, my / 4.2, graine + 177) > 0.32) clair *= 1 - 0.3 * boue;
    }

    // L'eau, avec sa berge et quelques reflets dans le sens du courant.
    const bord = eau + bruit(mx / 7, my / 7, graine + 81) * 1.5 + bruit(mx / 70, my / 70, graine + 83) * 2.2;
    teinter(c, BERGE, 0.75 * (1 - passage(DEMI_LIT, DEMI_LIT + 7, bord)));
    if (bord < DEMI_LIT + 1) {
      const dedans = 1 - passage(DEMI_LIT - 1, DEMI_LIT + 1, bord);
      const profond = 1 - passage(1, DEMI_LIT, bord);
      const e = [0, 1, 2].map((k) => EAU_BORD[k] + (EAU_FOND[k] - EAU_BORD[k]) * profond);
      teinter(c, e, dedans);
      // Au gué, on voit les galets sous l'eau.
      const gue = relief.gue(mx, my);
      if (gue) teinter(c, bruit(mx / 1.6, my / 1.6, graine + 95) > 0.1 ? [186, 176, 144] : [128, 134, 116], 0.72 * gue * dedans);
      const signe = lireGrille(relief.distances, cols, rangs, cg, rg);
      const fil = riviere ? bruit(signe / 1.5, lireGrille(relief.avances, cols, rangs, cg, rg) * 95, graine + 91) : bruit(mx / 26, my / 5, graine + 91);
      clair += (1.0 + 0.2 * passage(0.35, 0.8, fil) - clair) * dedans;
    }
    // Une ombre fine sous la berge.
    clair *= 1 - 0.28 * (1 - passage(0, 2.2, Math.abs(bord - DEMI_LIT)));

    c[0] *= clair * 1.03; c[1] *= clair; c[2] *= clair * 0.97 + 0.03;
    // Les ombres tirent vers un brun froid, pas vers le noir.
    teinter(c, [46, 44, 56], 0.4 * passage(0.72, 0.25, clair));

    // Courbes de niveau à l'encre : tous les 5 m, plus appuyées tous les 25 m.
    if (eau > DEMI_LIT + 5 && pente > 0.012) {
      const parPixel = pente / FINESSE;
      const ligne = (ecart, epais) => {
        const q = alt / ecart, d = Math.abs(q - Math.round(q)) * ecart / parPixel;
        return 1 - passage(epais * 0.4, epais, d);
      };
      const force = passage(0.012, 0.05, pente) * (roc ? 1 - 0.75 * passage(0.1, 0.25, pente) : 1);
      teinter(c, ENCRE, Math.max((roc ? 0.26 * passage(0.2, 0.1, pente) : 0.26) * ligne(5, 1.4), 0.5 * ligne(25, 2.2)) * force);
    }

    const o = i * 4;
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
    // Le bord de la carte est déchiré, comme peint au pinceau.
    const cote = Math.min(mx, my, relief.largeur - mx, relief.hauteur - my);
    const dechire = cote - 9 - 9 * bruitCouches(mx / 38, my / 38, graine + 99, 4);
    px[o + 3] = 255 * passage(-1.5, 2, dechire);
  }
  ctx.putImageData(image, 0, 0);
  planterArbres(ctx, relief, angle);
  return toile;
}

/** Des arbres vus d'en haut : une ombre, un houppier, une touche de lumière. */
function planterArbres(ctx, relief, angle) {
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const ox = 0.75 * ca + 0.65 * sa, oy = -0.75 * sa + 0.65 * ca; // l'ombre, elle aussi, suit l'écran
  const ecart = 9, arbres = [];
  for (let r = 0; r * ecart < relief.hauteur; r++) for (let c = 0; c * ecart < relief.largeur; c++) {
    const a = hasardCase(c, r, relief.graine + 141), b = hasardCase(c, r, relief.graine + 142), k = hasardCase(c, r, relief.graine + 143);
    const x = (c + 0.1 + a * 0.8) * ecart, y = (r + 0.1 + b * 0.8) * ecart;
    if (relief.foret(x, y) > 0.35 + k * 0.4) arbres.push([x * FINESSE, y * FINESSE, (3.6 + k * 2.6) * FINESSE, k]);
  }
  const { arbres: teintes = ["#47532b", "#3d4a28", "#535c30", "#4a4f2a"], touche = "rgba(156,156,86,.42)" } = CLIMATS[relief.carte.climat] ?? CLIMATS.vert;
  ctx.fillStyle = "rgba(20,18,16,.38)";
  for (const [x, y, t] of arbres) { ctx.beginPath(); ctx.arc(x + t * ox, y + t * oy, t, 0, 7); ctx.fill(); }
  for (const [x, y, t, k] of arbres) {
    ctx.fillStyle = teintes[Math.floor(k * 4)];
    ctx.beginPath(); ctx.arc(x, y, t, 0, 7); ctx.fill();
    ctx.fillStyle = touche;
    for (let i = 0; i < 4; i++) {
      const a = 3.4 + i * 0.55 + k - angle, d = t * (0.3 + 0.12 * i);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, t * 0.3, 0, 7); ctx.fill();
    }
  }
}

/** La carte en trois tailles : dessiner une image déjà réduite est plus net, et bien plus sûr. */
export function enTailles(toile) {
  const tailles = [toile];
  for (let i = 0; i < 2; i++) {
    const avant = tailles[i], t = new OffscreenCanvas(avant.width >> 1, avant.height >> 1);
    const ctx = t.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(avant, 0, 0, t.width, t.height);
    tailles.push(t);
  }
  return tailles.map((t) => t.transferToImageBitmap());
}
