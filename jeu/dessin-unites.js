// Les troupes vues du ciel, leurs enseignes et leurs ordres.
import { hasardCase } from "../moteur/bruit.js";
import { mur } from "../moteur/combat.js";
import { fiche, mesurer } from "../moteur/unites.js";
import { dessinerEmbleme, EMBLEMES } from "./emblemes.js";
import { dessinerHommes, numero } from "./figurines.js";
import { dessinerIcone } from "./icones.js";
import { ORDRES, resume, teinte } from "./textes.js";

export const NOIR = "#17100d", OS = "#fff4d6";

// Deux palettes : le rouge d'Io, le bleu d'Ia. Le menu décide qui porte laquelle.
const ROUGE = { manteau: "#c3221c", clair: "#ec6a4c", casque: "#f6cf83", corps: "#5e1512", plaque: "#b81d18", cimier: "#8e1410", dore: "#e59a3c" };
const BLEU = { manteau: "#24408f", clair: "#6f95dc", casque: "#e6ebf4", corps: "#161c38", plaque: "#23449c", cimier: "#1b2f74", dore: "#7fb0c9" };
export const CAMPS = { io: ROUGE, ia: BLEU };
export function choisirPalettes(joueur) {
  CAMPS.io = joueur === "Ia" ? BLEU : ROUGE;
  CAMPS.ia = joueur === "Ia" ? ROUGE : BLEU;
}

export function dessinerUnite(ctx, vue, u, temps, densite = 1) {
  if (u.perdue) return;
  const camp = CAMPS[u.camp], cap = u.cap + vue.angle;
  // De loin, une teinte sous les hommes garde le camp lisible ; de près, elle s'efface.
  const loin = Math.min(1, Math.max(0, (2.4 - vue.zoom) / 1.4));
  if (loin > 0 && !u.fuite) {
    ctx.save();
    ctx.translate(...vue.versEcran(u.x, u.y)); ctx.rotate(cap);
    ctx.fillStyle = camp.corps;
    ctx.globalAlpha = (fiche(u).serree ? 0.7 : 0.34) * u.cohesion * loin;
    ctx.beginPath();
    ctx.roundRect(-u.profondeur / 2 * vue.zoom - 1, -u.front / 2 * vue.zoom - 1, u.profondeur * vue.zoom + 2, u.front * vue.zoom + 2, 3);
    ctx.fill();
    ctx.restore();
  }
  dessinerHommes(ctx, vue, u, temps, camp, densite);
  dessinerMur(ctx, vue, u, cap);
  dessinerDrapeau(ctx, vue, u, temps, camp);
}

/** Le porte-enseigne, au milieu du premier rang. Il disparaît quand la troupe fuit : on a jeté l'étendard. */
function dessinerDrapeau(ctx, vue, u, temps, camp) {
  if (vue.zoom < 2.2 || u.fuite || !fiche(u).serree) return;
  const c = Math.cos(u.cap), s = Math.sin(u.cap), d = u.profondeur / 2 - 1.6;
  const [x, y] = vue.versEcran(u.x + c * d, u.y + s * d), k = vue.zoom * 0.55;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = "round";
  // La hampe monte vers le haut de l'écran : c'est ce que l'œil attend d'un étendard.
  ctx.strokeStyle = NOIR; ctx.lineWidth = 0.62; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9.5); ctx.stroke();
  ctx.strokeStyle = "#d8b377"; ctx.lineWidth = 0.32; ctx.stroke();
  const o = (q) => Math.sin(temps * 2.2 + q + numero(u.id)) * 0.45;
  ctx.beginPath(); ctx.moveTo(0.2, -9.3);
  ctx.bezierCurveTo(1.8, -9.3 + o(0), 3.4, -8.9 - o(1), 5, -9.2 + o(2));
  ctx.lineTo(4.4, -7.6 + o(2)); ctx.lineTo(5, -5.9 + o(2));
  ctx.bezierCurveTo(3.4, -5.7 - o(1), 1.8, -5.9 + o(0), 0.2, -5.9); ctx.closePath();
  ctx.fillStyle = camp.manteau; ctx.strokeStyle = NOIR; ctx.lineWidth = 0.42; ctx.stroke(); ctx.fill();
  ctx.strokeStyle = camp.casque; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(0.6, -7.6); ctx.lineTo(3.9, -7.6 + o(2) * 0.6); ctx.stroke();
  ctx.fillStyle = "#f2c550"; ctx.strokeStyle = NOIR; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.arc(0, -9.9, 0.75, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Les grands boucliers d'osier, plantés devant les archers. Ils tombent quand les rangs cèdent. */
function dessinerMur(ctx, vue, u, cap) {
  if (u.fuite || !fiche(u).mur) return;
  const debout = mur(u), n = Math.max(3, Math.round(u.front / Math.max(1.1, 3.5 / vue.zoom)));
  ctx.save();
  ctx.translate(...vue.versEcran(u.x, u.y)); ctx.rotate(cap);
  ctx.fillStyle = "#d8b56c"; ctx.strokeStyle = "rgba(23,16,13,.85)"; ctx.lineWidth = Math.min(1, 0.4 * vue.zoom * 0.4 + 0.4);
  const x = (u.profondeur / 2 + 0.4) * vue.zoom, pas = (u.front * vue.zoom) / n, e = Math.max(2, 0.55 * vue.zoom);
  for (let i = 0; i < n; i++) {
    if (!debout && i % 2) continue;
    ctx.beginPath(); ctx.rect(x - e / 2, -u.front * vue.zoom / 2 + i * pas + 0.5, debout ? e : e * 0.6, pas * 0.9); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** Distance d'un point de l'écran au rectangle d'une troupe. Négatif : dedans. */
function ecartTroupe(vue, u, x, y) {
  const [ux, uy] = vue.versEcran(u.x, u.y), cap = u.cap + vue.angle, c = Math.cos(cap), s = Math.sin(cap);
  const dx = x - ux, dy = y - uy;
  return Math.max(Math.abs(dx * c + dy * s) - (u.profondeur / 2) * vue.zoom, Math.abs(-dx * s + dy * c) - (u.front / 2) * vue.zoom);
}

export const RAYON_ENSEIGNE = 13;
const POSES = [[Math.PI, 0], [Math.PI, 22], [2.5, 0], [-2.5, 0], [Math.PI, 46], [1.571, 0], [-1.571, 0], [2.2, 30], [-2.2, 30], [0, 0]];
/**
 * Où planter chaque enseigne : à côté de la troupe, jamais sur des hommes, jamais l'une sur
 * l'autre. `avant` garde le choix précédent, pour qu'elles ne sautent pas d'un côté à l'autre.
 */
export function placerEnseignes(vue, unites, avant) {
  const posees = new Map(), r = RAYON_ENSEIGNE;
  for (const u of unites) {
    if (u.perdue) continue;
    const [ux, uy] = vue.versEcran(u.x, u.y), cap = u.cap + vue.angle;
    let choix = null, min = Infinity;
    for (let i = 0; i < POSES.length; i++) {
      const [a, plus] = POSES[i], bord = Math.min(((u.profondeur / 2) * vue.zoom) / Math.max(0.01, Math.abs(Math.cos(a))), ((u.front / 2) * vue.zoom) / Math.max(0.01, Math.abs(Math.sin(a))));
      const d = bord + r + 7 + plus, x = ux + Math.cos(cap + a) * d, y = uy + Math.sin(cap + a) * d;
      let note = i * 0.35 - (avant.get(u.id)?.i === i ? 1.6 : 0) + (a === 0 ? 3 : 0);
      for (const v of unites) if (!v.perdue) { const e = ecartTroupe(vue, v, x, y); if (e < r + 2) note += 4 * Math.min(1.5, (r + 2 - e) / r); }
      for (const p of posees.values()) { const n = Math.hypot(p.x - x, p.y - y); if (n < r * 2.35) note += 7 * (1 - n / (r * 2.35)) + 2; }
      if (note < min) { min = note; choix = { x, y, i }; }
    }
    posees.set(u.id, choix);
  }
  return posees;
}

/**
 * L'enseigne : sa forme dit le type de troupe, son emblème la troupe exacte, sa couleur le
 * camp, sa barre le courage. Rond = lourde, carré = archers, losange = légère, fanion = cavalerie.
 */
export function dessinerEnseigne(ctx, vue, u, place, { choisie, survolee, etat, nom, temps, discrete }) {
  if (u.perdue || !place) return;
  const { x, y } = place, r = choisie || survolee ? RAYON_ENSEIGNE + 2.5 : RAYON_ENSEIGNE, camp = CAMPS[u.camp];
  ctx.save();
  // Un fil relie l'enseigne à sa troupe : on ne se demande jamais à qui elle est.
  const [ux, uy] = vue.versEcran(u.x, u.y);
  ctx.lineCap = "round";
  for (const [c, l] of [["rgba(23,16,13,.7)", 3.4], [camp.casque, 1.4]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (ux - x) * 0.72, y + (uy - y) * 0.72); if (ecartTroupe(vue, u, x, y) > r + 9) ctx.stroke(); }
  if (discrete && !choisie && !survolee) {
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.strokeStyle = NOIR; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = u.fuite ? "#e9e2d0" : etat ? teinte(u.moral) : camp.plaque; ctx.fill();
    ctx.restore();
    return;
  }
  if (u.fuite) ctx.globalAlpha = 0.85;
  ctx.beginPath();
  if (u.type === "lourde") ctx.arc(x, y, r, 0, 7);
  else if (u.type === "archers") ctx.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84);
  else if (u.type === "legere") { const d = r * 1.28; ctx.moveTo(x, y - d); ctx.lineTo(x + d, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d, y); ctx.closePath(); }
  else { const l = r * 1.25, h = r * 0.95; ctx.moveTo(x - l, y - h); ctx.lineTo(x + l, y - h); ctx.lineTo(x + l * 0.62, y); ctx.lineTo(x + l, y + h); ctx.lineTo(x - l, y + h); ctx.closePath(); }
  ctx.lineJoin = "round";
  ctx.strokeStyle = NOIR; ctx.lineWidth = choisie ? 7 : 4.6; ctx.stroke();
  ctx.fillStyle = u.fuite ? "#e9e2d0" : camp.plaque; ctx.fill();
  ctx.strokeStyle = choisie ? "#ffffff" : u.fuite ? camp.plaque : camp.casque; ctx.lineWidth = choisie ? 3 : 1.6; ctx.stroke();
  const ix = u.type === "cavalerie" ? x - 2 : x;
  if (u.fuite || !(u.modele in EMBLEMES)) dessinerIcone(ctx, u.fuite ? "fuite" : u.type, ix, y, r * 1.2, u.fuite ? camp.plaque : OS);
  else dessinerEmbleme(ctx, u.modele, ix, y, r * (u.type === "legere" ? 1.22 : 1.4), OS, camp.plaque);

  // Les galons : une barre d'or par niveau gagné au-dessus de l'ordinaire.
  if (u.niveau > 1 && !u.fuite) for (let i = 0; i < u.niveau - 1; i++) {
    const gx = x - (u.niveau - 2) * 3.5 + i * 7, gy = y - r * (u.type === "legere" ? 1.28 : 1) - 5.5;
    ctx.fillStyle = NOIR; ctx.fillRect(gx - 3.8, gy - 3.4, 7.6, 6.8); ctx.fillStyle = "#ffc81f"; ctx.fillRect(gx - 2, gy - 1.9, 4, 3.8);
  }

  // L'étoile du général : les ordres partent de là.
  if (u.general && !u.fuite) {
    ctx.beginPath(); ctx.arc(x + r * 0.95, y - r * 0.95, 8, 0, 7); ctx.fillStyle = NOIR; ctx.fill();
    dessinerIcone(ctx, "general", x + r * 0.95, y - r * 0.95, 12, "#ffc81f");
  }
  if (etat && !u.fuite) {
    const v = u.moral, l = 26, bx = x - l / 2, by = y + r * (u.type === "legere" ? 1.28 : 1) + 4;
    // Une troupe prête à fuir clignote pendant le film.
    const alerte = v < 0.4 && temps != null && Math.sin(temps * 1.6) > 0.2;
    ctx.fillStyle = NOIR; ctx.fillRect(bx - 1.5, by - 1.5, l + 3, 6.5);
    ctx.fillStyle = alerte ? "#ffffff" : teinte(v); ctx.fillRect(bx, by, Math.max(2, l * v), 3.5);
  }
  ctx.restore();
  if (nom) etiquette(ctx, x, y - r - 17, nom, etat ? resume(u) : null);
}

/** Un nom sur une plaque sombre : lisible sur tout terrain. */
export function etiquette(ctx, x, y, titre, etat) {
  ctx.save();
  ctx.font = "700 18px Cardo, Georgia, serif";
  const l1 = ctx.measureText(titre).width;
  ctx.font = "17px Cardo, Georgia, serif";
  const l2 = etat ? ctx.measureText(etat.texte).width : 0;
  const l = Math.max(l1, l2) + 24, h = etat ? 50 : 30;
  const px = Math.max(6, x - l / 2), py = Math.max(6, y - h + 6);
  ctx.fillStyle = "rgba(23,16,13,.94)";
  ctx.beginPath(); ctx.roundRect(px, py, l, h, 3); ctx.fill();
  ctx.textBaseline = "middle";
  ctx.fillStyle = OS;
  ctx.font = "700 18px Cardo, Georgia, serif"; ctx.fillText(titre, px + 12, py + 16);
  if (etat) { ctx.font = "17px Cardo, Georgia, serif"; ctx.fillStyle = teinte(etat.valeur); ctx.fillText(etat.texte, px + 12, py + 36); }
  ctx.restore();
}

function cadre(ctx, vue, u, marge) {
  ctx.save();
  ctx.translate(...vue.versEcran(u.x, u.y));
  ctx.rotate(u.cap + vue.angle);
  const p = (u.profondeur / 2) * vue.zoom + marge, f = (u.front / 2) * vue.zoom + marge;
  ctx.beginPath();
  ctx.rect(-p, -f, p * 2, f * 2);
  // Une pointe devant : on voit d'un coup d'œil où regarde la ligne.
  ctx.moveTo(p, -7); ctx.lineTo(p + 9, 0); ctx.lineTo(p, 7);
}

export function dessinerSelection(ctx, vue, u) {
  cadre(ctx, vue, u, 5);
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(23,16,13,.8)"; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}

export function dessinerFantome(ctx, vue, u, couleur, alpha = 1) {
  cadre(ctx, vue, u, 2);
  ctx.fillStyle = couleur; ctx.globalAlpha = 0.28 * alpha; ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "rgba(23,16,13,.75)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function ligne(ctx, vue, points, couleur, largeur, alpha, pointille) {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.globalAlpha = alpha;
  if (pointille) ctx.setLineDash(pointille);
  ctx.beginPath();
  points.forEach((p, i) => { const [x, y] = vue.versEcran(...p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.strokeStyle = "rgba(23,16,13,.78)"; ctx.lineWidth = largeur + 3.4; ctx.stroke();
  ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.stroke();
  ctx.restore();
}

/** Médaillon de l'ordre : sa couleur ET son icône, pour ne pas dépendre de la couleur seule. */
export function medaillon(ctx, x, y, nom, couleur, r = 12) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = "rgba(23,16,13,.85)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = couleur; ctx.fill();
  dessinerIcone(ctx, nom, x, y, r * 1.25, NOIR);
  ctx.restore();
}

/** Trait plein : ce tour-ci. Pointillé : la suite, si rien ne change. */
export function dessinerOrdre(ctx, vue, u, ordre, projection, choisie, enRetrait = false) {
  const { couleur } = ORDRES[ordre.type], alpha = choisie ? 1 : enRetrait ? 0.34 : 0.78;
  if (!projection) { // « Tenir » : un bouclier devant la troupe
    const [x, y] = vue.versEcran(u.x, u.y), d = (u.profondeur / 2) * vue.zoom + 17, cap = u.cap + vue.angle;
    ctx.save(); ctx.globalAlpha = alpha;
    medaillon(ctx, x + Math.cos(cap) * d, y + Math.sin(cap) * d, ordre.type, couleur, 11);
    ctx.restore();
    return;
  }
  // Une troupe arrêtée en route (un ennemi, un ordre abandonné) n'a plus de chemin à montrer.
  if (ordre.chemin && !projection.fini && projection.unite.ordre) {
    const reste = ordre.chemin.slice(projection.unite.ordre.etape);
    ligne(ctx, vue, [[projection.unite.x, projection.unite.y], ...reste], couleur, 2, alpha * 0.8, [2, 8]);
  }
  ligne(ctx, vue, projection.trace, couleur, choisie ? 4.4 : 3, alpha);
  dessinerFantome(ctx, vue, projection.unite, couleur, alpha);
  ctx.save(); ctx.globalAlpha = alpha;
  medaillon(ctx, ...vue.versEcran(projection.unite.x, projection.unite.y), ordre.type, couleur, choisie ? 13 : 11);
  ctx.restore();
}

/** Rectangle fantôme pendant qu'on répartit des unités le long d'une ligne. */
export function fantomeEn(u, x, y, cap) {
  const f = { ...u, x, y, cap };
  mesurer(f);
  return f;
}

/** Un corps laissé au sol = 2 hommes tombés, avec le bouclier qu'ils ont lâché. */
export function dessinerMorts(ctx, vue, morts, t) {
  const z = vue.zoom, r = Math.max(0.75, 0.62 * z), pres = z > 4;
  for (const camp of ["io", "ia"]) {
    const visibles = [];
    for (const m of morts) if (m.camp === camp && m.t <= t) { const [x, y] = vue.versEcran(m.x, m.y); if (x > -20 && y > -20 && x < vue.largeur + 20 && y < vue.hauteur + 20) visibles.push([x, y, m.x * 7 + m.y + vue.angle]); }
    if (!pres) {
      // De loin, de simples taches : il peut y en avoir des milliers.
      ctx.fillStyle = "rgba(74,14,10,.3)"; for (const [x, y] of visibles) ctx.fillRect(x - r * 1.5, y - r * 1.1, r * 3, r * 2.2);
      ctx.fillStyle = CAMPS[camp].corps; for (const [x, y, a] of visibles) Math.cos(a) > 0 ? ctx.fillRect(x - r * 1.2, y - r * 0.55, r * 2.4, r * 1.1) : ctx.fillRect(x - r * 0.55, y - r * 1.2, r * 1.1, r * 2.4);
      if (z > 1.4) { ctx.fillStyle = CAMPS[camp].casque; for (const [x, y, a] of visibles) ctx.fillRect(x + Math.cos(a) * r - r * 0.3, y + Math.sin(a) * r - r * 0.3, r * 0.6, r * 0.6); }
      continue;
    }
    const lot = (couleur, dx, rx, ry) => {
      ctx.fillStyle = couleur; ctx.beginPath();
      for (const [x, y, a] of visibles) { const px = x + Math.cos(a) * dx, py = y + Math.sin(a) * dx; ctx.moveTo(px + Math.cos(a) * rx, py + Math.sin(a) * rx); ctx.ellipse(px, py, rx, ry, a, 0, 7); }
      ctx.fill();
    };
    lot("rgba(74,14,10,.34)", 0, r * 1.9, r * 1.2);
    lot(CAMPS[camp].corps, 0, r * 1.25, r * 0.5); lot("#a9764f", r * 1.35, r * 0.34, r * 0.34);
    lot(CAMPS[camp].casque, -r * 1.1, r * 0.8, r * 0.6); lot(CAMPS[camp].corps, -r * 1.1, r * 0.58, r * 0.4);
  }
}

/** La volée de javelots, pendant les deux secondes où elle est en l'air. */
export function dessinerLancers(ctx, vue, lancers, poses, t) {
  const parId = new Map(poses.map((u) => [u.id, u]));
  ctx.save();
  ctx.lineCap = "round";
  for (const l of lancers) {
    const fleches = l.arme === "fleches", k = (t - l.t) / (fleches ? 5 : 2.6);
    if (k < 0 || k > 1) continue;
    const a = parId.get(l.de), b = parId.get(l.vers);
    if (!a || !b) continue;
    ctx.beginPath();
    for (let i = 0; i < 54; i++) {
      const e = (i / 53 - 0.5) * 0.94, d = ((i * 7) % 11) * 0.028;
      const f = Math.min(1, Math.max(0, k * 1.2 - d)), f2 = Math.min(1, f + (fleches ? 0.045 : 0.13));
      if (f <= 0 || f >= 1) continue;
      const x0 = a.x - Math.sin(a.cap) * a.front * e, y0 = a.y + Math.cos(a.cap) * a.front * e;
      const x1 = b.x - Math.sin(a.cap) * b.front * e * 0.8, y1 = b.y + Math.cos(a.cap) * b.front * e * 0.8;
      const point = (q) => { const [px, py] = vue.versEcran(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); return [px, py - Math.sin(q * Math.PI) * (fleches ? 20 : 7) * vue.zoom]; };
      ctx.moveTo(...point(f)); ctx.lineTo(...point(f2));
    }
    ctx.strokeStyle = "rgba(23,16,13,.6)"; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = OS; ctx.lineWidth = fleches ? 0.9 : 1.15; ctx.stroke();
  }
  ctx.restore();
}

/** La poussière des troupes qui courent. */
export function dessinerPoussiere(ctx, vue, u, temps) {
  if (u.perdue || u.vitesse < 2) return;
  const n = Math.min(18, 5 + Math.round(u.vitesse * 2));
  const c = Math.cos(u.cap), s = Math.sin(u.cap), g = numero(u.id);
  ctx.save();
  ctx.fillStyle = "#e2d0a4";
  for (let i = 0; i < n; i++) {
    const vie = (temps * 0.28 + hasardCase(i, 5, g)) % 1;
    const derriere = u.profondeur / 2 + vie * u.vitesse * 5, droite = (hasardCase(i, 6, g) - 0.5) * u.front;
    const [x, y] = vue.versEcran(u.x - c * derriere - s * droite, u.y - s * derriere + c * droite);
    ctx.globalAlpha = 0.24 * (1 - vie);
    ctx.beginPath(); ctx.arc(x, y, (2.5 + vie * 8) * vue.zoom, 0, 7); ctx.fill();
  }
  ctx.restore();
}
