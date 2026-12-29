// Les hommes vus du ciel, leurs enseignes et leurs ordres. Un point = 10 hommes.
import { hasardCase } from "../moteur/bruit.js";
import { mur } from "../moteur/combat.js";
import { fiche, mesurer } from "../moteur/unites.js";
import { dessinerIcone } from "./icones.js";
import { ORDRES, resume, teinte } from "./textes.js";

export const HOMMES_PAR_POINT = 10;
export const NOIR = "#17100d", OS = "#fff4d6";

// Deux palettes : le rouge d'Io, le bleu d'Ia. Le menu décide qui porte laquelle.
const ROUGE = { manteau: "#c3221c", clair: "#ec6a4c", casque: "#f6cf83", corps: "#5e1512", plaque: "#b81d18" };
const BLEU = { manteau: "#24408f", clair: "#6f95dc", casque: "#e6ebf4", corps: "#161c38", plaque: "#23449c" };
export const CAMPS = { io: ROUGE, ia: BLEU };
export function choisirPalettes(joueur) {
  CAMPS.io = joueur === "Ia" ? BLEU : ROUGE;
  CAMPS.ia = joueur === "Ia" ? ROUGE : BLEU;
}

const FORMES = {
  lourde: { rangs: 4, rayon: 1.85 },
  archers: { rangs: 5, rayon: 1.45 },
  legere: { rangs: 3, rayon: 1.15 },
  cavalerie: { rangs: 2, rayon: 1.75 },
};

const numeros = new Map();
function numero(id) {
  if (!numeros.has(id)) { let n = 7; for (const c of id) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0; numeros.set(id, n); }
  return numeros.get(id);
}

/** Place chaque point dans la formation, avec le petit désordre propre à des hommes. */
export function placerHommes(u, temps) {
  const forme = FORMES[u.type];
  const n = Math.ceil(u.effectif / HOMMES_PAR_POINT);
  const files = Math.ceil(n / forme.rangs);
  const g = numero(u.id);
  const c = Math.cos(u.cap), s = Math.sin(u.cap);
  const desordre = u.fuite ? 0.55 + 0.5 * (1 - u.cohesion) : 1 - (u.cohesion ?? 1);
  // Dans la mêlée, les premiers rangs avancent et reculent ; à l'arrière, on attend.
  const pousse = u.engage?.melee ? 1.5 : u.engage ? 0.25 : 0;
  const pas = Math.min(1, (u.vitesse ?? 0) / 1.2);
  const points = [];
  for (let i = 0; i < n; i++) {
    const file = i % files, rang = Math.floor(i / files);
    const dernier = rang === Math.floor((n - 1) / files);
    const largeur = dernier ? n - rang * files : files;
    const h1 = hasardCase(i, 1, g) - 0.5, h2 = hasardCase(i, 2, g) - 0.5;
    let droite = ((file + 0.5) / files - 0.5) * u.front + (files - largeur) * 0.5 * (u.front / files);
    let devant = (0.5 - (rang + 0.5) / forme.rangs) * u.profondeur;
    // Une troupe légère n'est jamais bien alignée : on la reconnaît aussi à ça.
    const lache = u.type === "legere" ? 3.2 : 1;
    droite += h1 * (lache + desordre * 26);
    devant += h2 * (lache * 0.9 + desordre * 34) + pas * 0.5 * Math.sin(temps * 2.4 + h1 * 9 + file * 0.35);
    if (pousse) devant += pousse * (1 - rang / forme.rangs) * Math.sin(temps * 1.9 + file * 0.7 + h2 * 6);
    points.push([u.x + c * devant - s * droite, u.y + s * devant + c * droite]);
  }
  return points;
}

export function dessinerUnite(ctx, vue, u, temps) {
  if (u.perdue) return;
  const camp = CAMPS[u.camp], forme = FORMES[u.type];
  const r = Math.max(u.type === "legere" ? 1.25 : 1.7, forme.rayon * vue.zoom);
  const cap = u.cap + vue.angle, c = Math.cos(cap), s = Math.sin(cap);
  const points = placerHommes(u, temps).map(([x, y]) => vue.versEcran(x, y));
  const lot = (couleur, rayon, dx, dy, long = 1, large = 1) => {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    for (const [x, y] of points) {
      ctx.moveTo(x + dx + c * rayon * long, y + dy + s * rayon * long);
      ctx.ellipse(x + dx, y + dy, rayon * long, rayon * large, cap, 0, 7);
    }
    ctx.fill();
  };
  const traits = (couleur, epais, debut, fin, cote) => {
    ctx.strokeStyle = couleur; ctx.lineWidth = epais; ctx.lineCap = "round";
    ctx.beginPath();
    for (const [x, y] of points) {
      const px = x - s * r * cote, py = y + c * r * cote;
      ctx.moveTo(px + c * r * debut, py + s * r * debut); ctx.lineTo(px + c * r * fin, py + s * r * fin);
    }
    ctx.stroke();
  };
  // De loin, une teinte sous les hommes garde le camp lisible.
  if (vue.zoom < 2.4 && !u.fuite) {
    ctx.save();
    ctx.translate(...vue.versEcran(u.x, u.y)); ctx.rotate(cap);
    ctx.fillStyle = camp.manteau;
    ctx.globalAlpha = (u.type === "lourde" || u.type === "archers" ? 0.6 : 0.3) * u.cohesion;
    ctx.beginPath();
    ctx.roundRect(-u.profondeur / 2 * vue.zoom - 1, -u.front / 2 * vue.zoom - 1, u.profondeur * vue.zoom + 2, u.front * vue.zoom + 2, 3);
    ctx.fill();
    ctx.restore();
  }
  const pres = r > 2.6; // de près, on distingue lances, javelots et têtes de chevaux
  if (u.type === "cavalerie") {
    lot("rgba(18,13,10,.5)", r * 1.1, r * 0.7, r * 0.6, 2, 0.75);
    lot("#4d2f1b", r, 0, 0, 2, 0.72);
    lot("#7a5232", r * 0.42, c * r * 1.75, s * r * 1.75, 1.2, 0.8);
    lot(camp.manteau, r * 0.82, -c * r * 0.2, -s * r * 0.2);
    lot(camp.casque, r * 0.42, 0, 0);
  } else if (u.type === "legere") {
    lot("rgba(18,13,10,.45)", r * 1.1, r * 0.8, r * 0.7);
    if (pres) traits("#e9d6a6", Math.max(0.8, r * 0.22), -1.2, 2.4, 0.9);
    lot(camp.clair, r * 1.1, 0, 0);
    lot("#5b3a22", r * 0.55, 0, 0);
  } else if (u.type === "archers") {
    lot("rgba(18,13,10,.5)", r * 1.1, r * 0.7, r * 0.6);
    if (pres) traits("#5b3a22", Math.max(0.8, r * 0.2), -0.6, 0.9, 1.1);
    lot(camp.clair, r, 0, 0);
    lot("#f0d9a0", r * 0.52, 0, 0);
    dessinerMur(ctx, vue, u, cap);
  } else if (fiche(u).bouclier === "scutum") {
    // Le grand bouclier long des Romains : une barre devant chaque homme.
    lot("rgba(18,13,10,.5)", r * 1.1, r * 0.7, r * 0.6);
    lot("#8d8577", r * 0.85, 0, 0);
    lot(camp.casque, r * 1.2, c * r * 0.55, s * r * 0.55, 0.42, 1);
    lot(camp.manteau, r * 1.02, c * r * 0.6, s * r * 0.6, 0.34, 1);
  } else {
    lot("rgba(18,13,10,.5)", r * 1.15, r * 0.7, r * 0.6);
    if (pres) traits("#ecdcae", Math.max(0.8, r * 0.18), 0.2, 2.5, 0.8);
    // Grand bouclier rond, cerclé de bronze.
    lot(camp.casque, r * 1.08, 0, 0);
    lot(camp.manteau, r * 0.86, 0, 0);
    lot(camp.casque, r * 0.34, 0, 0);
  }
}

/** Les grands boucliers d'osier, plantés devant les archers. Ils tombent quand les rangs cèdent. */
function dessinerMur(ctx, vue, u, cap) {
  if (u.fuite || !fiche(u).mur) return;
  const debout = mur(u), n = Math.max(3, Math.round(u.front / 4.5));
  ctx.save();
  ctx.translate(...vue.versEcran(u.x, u.y)); ctx.rotate(cap);
  ctx.fillStyle = "#d8b56c"; ctx.strokeStyle = "rgba(23,16,13,.85)"; ctx.lineWidth = 1;
  const x = (u.profondeur / 2 + 0.6) * vue.zoom, pas = (u.front * vue.zoom) / n, e = Math.max(2, 1.6 * vue.zoom);
  for (let i = 0; i < n; i++) {
    if (!debout && i % 2) continue;
    ctx.beginPath(); ctx.rect(x - e / 2, -u.front * vue.zoom / 2 + i * pas + 0.5, debout ? e : e * 0.6, pas - 1); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** Où planter l'enseigne : derrière la troupe, pour ne pas cacher le front. */
export function placeEnseigne(vue, u) {
  const recul = (u.profondeur / 2) * vue.zoom + 25, cap = u.cap + vue.angle;
  const [x, y] = vue.versEcran(u.x, u.y);
  return [x - Math.cos(cap) * recul, y - Math.sin(cap) * recul];
}

/**
 * L'enseigne : sa forme dit le type de troupe, sa couleur le camp, sa barre le courage.
 * Rond = lourde, carré = archers, losange = légère, fanion = cavalerie.
 */
export function dessinerEnseigne(ctx, vue, u, { choisie, survolee, etat, nom, temps }) {
  if (u.perdue) return;
  const [x, y] = placeEnseigne(vue, u), r = choisie || survolee ? 17 : 14.5;
  const camp = CAMPS[u.camp];
  ctx.save();
  if (u.fuite) ctx.globalAlpha = 0.85;
  ctx.beginPath();
  if (u.type === "lourde") ctx.arc(x, y, r, 0, 7);
  else if (u.type === "archers") ctx.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84);
  else if (u.type === "legere") { const d = r * 1.28; ctx.moveTo(x, y - d); ctx.lineTo(x + d, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d, y); ctx.closePath(); }
  else { const l = r * 1.25, h = r * 0.95; ctx.moveTo(x - l, y - h); ctx.lineTo(x + l, y - h); ctx.lineTo(x + l * 0.62, y); ctx.lineTo(x + l, y + h); ctx.lineTo(x - l, y + h); ctx.closePath(); }
  ctx.lineJoin = "round";
  ctx.strokeStyle = NOIR; ctx.lineWidth = choisie ? 8 : 5.5; ctx.stroke();
  ctx.fillStyle = u.fuite ? "#e9e2d0" : camp.plaque; ctx.fill();
  ctx.strokeStyle = choisie ? "#ffffff" : u.fuite ? camp.plaque : camp.casque; ctx.lineWidth = choisie ? 3.4 : 1.8; ctx.stroke();
  dessinerIcone(ctx, u.fuite ? "fuite" : u.type, u.type === "cavalerie" ? x - 2 : x, y, r * 1.15, u.fuite ? camp.plaque : OS);

  // L'étoile du général : les ordres partent de là.
  if (u.general && !u.fuite) {
    ctx.beginPath(); ctx.arc(x + r * 0.95, y - r * 0.95, 8.5, 0, 7); ctx.fillStyle = NOIR; ctx.fill();
    dessinerIcone(ctx, "general", x + r * 0.95, y - r * 0.95, 13, "#ffc81f");
  }
  if (etat && !u.fuite) {
    const v = u.moral, l = 30, bx = x - l / 2, by = y + r * (u.type === "legere" ? 1.28 : 1) + 5;
    // Une troupe prête à fuir clignote pendant le film.
    const alerte = v < 0.4 && temps != null && Math.sin(temps * 1.6) > 0.2;
    ctx.fillStyle = NOIR; ctx.fillRect(bx - 1.5, by - 1.5, l + 3, 7.5);
    ctx.fillStyle = alerte ? "#ffffff" : teinte(v); ctx.fillRect(bx, by, Math.max(2, l * v), 4.5);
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
export function dessinerOrdre(ctx, vue, u, ordre, projection, choisie) {
  const { couleur } = ORDRES[ordre.type], alpha = choisie ? 1 : 0.78;
  if (!projection) { // « Tenir » : un bouclier devant la troupe
    const [x, y] = vue.versEcran(u.x, u.y), d = (u.profondeur / 2) * vue.zoom + 17, cap = u.cap + vue.angle;
    ctx.save(); ctx.globalAlpha = alpha;
    medaillon(ctx, x + Math.cos(cap) * d, y + Math.sin(cap) * d, ordre.type, couleur, 11);
    ctx.restore();
    return;
  }
  if (ordre.chemin && !projection.fini) {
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

/** Un corps laissé au sol = 10 hommes tombés. */
export function dessinerMorts(ctx, vue, morts, t) {
  const r = Math.max(1.3, 1.4 * vue.zoom);
  for (const camp of ["io", "ia"]) {
    ctx.fillStyle = CAMPS[camp].corps;
    ctx.beginPath();
    for (const m of morts) {
      if (m.camp !== camp || m.t > t) continue;
      const [x, y] = vue.versEcran(m.x, m.y), a = m.x * 7 + m.y + vue.angle;
      ctx.moveTo(x, y);
      ctx.ellipse(x, y, r * 1.25, r * 0.55, a, 0, 7);
    }
    ctx.fill();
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
    for (let i = 0; i < 18; i++) {
      const e = (i / 17 - 0.5) * 0.8, d = ((i * 7) % 5) * 0.05;
      const f = Math.min(1, Math.max(0, k * 1.2 - d)), f2 = Math.min(1, f + (fleches ? 0.045 : 0.13));
      if (f <= 0 || f >= 1) continue;
      const x0 = a.x - Math.sin(a.cap) * a.front * e, y0 = a.y + Math.cos(a.cap) * a.front * e;
      const x1 = b.x - Math.sin(a.cap) * b.front * e * 0.8, y1 = b.y + Math.cos(a.cap) * b.front * e * 0.8;
      const point = (q) => { const [px, py] = vue.versEcran(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); return [px, py - Math.sin(q * Math.PI) * (fleches ? 20 : 7) * vue.zoom]; };
      ctx.moveTo(...point(f)); ctx.lineTo(...point(f2));
    }
    ctx.strokeStyle = "rgba(23,16,13,.7)"; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = OS; ctx.lineWidth = fleches ? 1.2 : 1.6; ctx.stroke();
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
