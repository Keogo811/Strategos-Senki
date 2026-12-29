// Les hommes vus du ciel. Un point = 10 hommes.
import { hasardCase } from "../moteur/bruit.js";
import { mesurer } from "../moteur/unites.js";

export const HOMMES_PAR_POINT = 10;
const CAMPS = {
  io: { manteau: "#a8201c", casque: "#efc879" },
  ia: { manteau: "#1f2b5c", casque: "#dfe3ea" },
};
const FORMES = {
  lourde: { rangs: 4, rayon: 1.75 },
  legere: { rangs: 3, rayon: 1.35 },
  cavalerie: { rangs: 2, rayon: 1.6, cheval: true },
};
export const COULEURS_ORDRE = {
  marcher: "#f4e6c4", charger: "#f0623f", tenir: "#f4e6c4", harceler: "#efc94c", replier: "#9cc3d8",
};

const numero = (id) => { let n = 7; for (const c of id) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0; return n; };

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
    droite += h1 * (1 + desordre * 26);
    devant += h2 * (0.9 + desordre * 34) + pas * 0.5 * Math.sin(temps * 2.4 + h1 * 9 + file * 0.35);
    if (pousse) devant += pousse * (1 - rang / forme.rangs) * Math.sin(temps * 1.9 + file * 0.7 + h2 * 6);
    points.push([u.x + c * devant - s * droite, u.y + s * devant + c * droite]);
  }
  return points;
}

export function dessinerUnite(ctx, vue, u, temps) {
  if (u.perdue) return;
  const camp = CAMPS[u.camp], forme = FORMES[u.type];
  const r = Math.max(1.6, forme.rayon * vue.zoom);
  const c = Math.cos(u.cap), s = Math.sin(u.cap);
  const points = placerHommes(u, temps).map(([x, y]) => vue.versEcran(x, y));
  const lot = (couleur, rayon, dx, dy, allonge) => {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    for (const [x, y] of points) {
      ctx.moveTo(x + dx + rayon, y + dy);
      if (allonge) ctx.ellipse(x + dx, y + dy, rayon * allonge, rayon * 0.62, u.cap, 0, 7);
      else ctx.arc(x + dx, y + dy, rayon, 0, 7);
    }
    ctx.fill();
  };
  // De loin, une teinte sous les hommes garde le camp lisible.
  if (vue.zoom < 2.2) {
    const [ux, uy] = vue.versEcran(u.x, u.y);
    ctx.save();
    ctx.translate(ux, uy); ctx.rotate(u.cap);
    ctx.fillStyle = camp.manteau;
    ctx.globalAlpha = u.fuite ? 0 : 0.42 * (u.cohesion ?? 1);
    ctx.beginPath();
    ctx.roundRect(-u.profondeur / 2 * vue.zoom - 1, -u.front / 2 * vue.zoom - 1, u.profondeur * vue.zoom + 2, u.front * vue.zoom + 2, 3);
    ctx.fill();
    ctx.restore();
  }
  // L'ombre tombe au sud-est, comme celle du relief.
  lot("rgba(18,13,10,.5)", r * 1.15, r * 0.7, r * 0.6, forme.cheval && 1.7);
  if (forme.cheval) {
    lot("#4a3020", r * 1.1, 0, 0, 1.75);
    lot(camp.manteau, r * 0.78, 0, 0);
  } else lot(camp.manteau, r, 0, 0);
  lot(camp.casque, r * 0.42, c * r * 0.3, s * r * 0.3);
}

function cadre(ctx, vue, u, marge) {
  const [x, y] = vue.versEcran(u.x, u.y);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(u.cap);
  const p = (u.profondeur / 2) * vue.zoom + marge, f = (u.front / 2) * vue.zoom + marge;
  ctx.beginPath();
  ctx.rect(-p, -f, p * 2, f * 2);
  // Une pointe devant : on voit d'un coup d'œil où regarde la ligne.
  ctx.moveTo(p, -6); ctx.lineTo(p + 7, 0); ctx.lineTo(p, 6);
}

export function dessinerSelection(ctx, vue, u) {
  cadre(ctx, vue, u, 5);
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(20,14,10,.7)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
}

export function dessinerFantome(ctx, vue, u, couleur) {
  cadre(ctx, vue, u, 2);
  ctx.fillStyle = couleur; ctx.globalAlpha = 0.22; ctx.fill();
  ctx.globalAlpha = 0.95; ctx.strokeStyle = couleur; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.stroke();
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
  ctx.strokeStyle = "rgba(20,14,10,.6)"; ctx.lineWidth = largeur + 2.4; ctx.stroke();
  ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.stroke();
  ctx.restore();
}

/** Trait plein : ce tour-ci. Pointillé : la suite, si rien ne change. */
export function dessinerOrdre(ctx, vue, ordre, projection, choisie) {
  const couleur = COULEURS_ORDRE[ordre.type];
  const alpha = choisie ? 1 : 0.6;
  if (ordre.chemin && !projection.fini) {
    const reste = ordre.chemin.slice(projection.unite.ordre.etape);
    ligne(ctx, vue, [[projection.unite.x, projection.unite.y], ...reste], couleur, 1.4, alpha * 0.65, [3, 7]);
  }
  ligne(ctx, vue, projection.trace, couleur, choisie ? 3 : 2, alpha);
  ctx.save();
  ctx.globalAlpha = alpha;
  dessinerFantome(ctx, vue, projection.unite, couleur);
  ctx.restore();
}

/** Rectangle fantôme pendant qu'on répartit des unités le long d'une ligne. */
export function fantomeEn(u, x, y, cap) {
  const f = { ...u, x, y, cap };
  mesurer(f);
  return f;
}

const CORPS = { io: "#5e1512", ia: "#161c38" };

/** Un corps laissé au sol = 10 hommes tombés. */
export function dessinerMorts(ctx, vue, morts, t) {
  const r = Math.max(1.2, 1.35 * vue.zoom);
  for (const camp of ["io", "ia"]) {
    ctx.fillStyle = CORPS[camp];
    ctx.beginPath();
    for (const m of morts) {
      if (m.camp !== camp || m.t > t) continue;
      const [x, y] = vue.versEcran(m.x, m.y), a = m.x * 7 + m.y;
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
    const k = (t - l.t) / 2.2;
    if (k < 0 || k > 1) continue;
    const a = parId.get(l.de), b = parId.get(l.vers);
    if (!a || !b) continue;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const e = (i / 15 - 0.5) * 0.8, d = ((i * 7) % 5) * 0.05;
      const f = Math.min(1, Math.max(0, k * 1.2 - d)), f2 = Math.min(1, f + 0.12);
      if (f <= 0 || f >= 1) continue;
      const x0 = a.x - Math.sin(a.cap) * a.front * e, y0 = a.y + Math.cos(a.cap) * a.front * e;
      const x1 = b.x - Math.sin(a.cap) * b.front * e * 0.8, y1 = b.y + Math.cos(a.cap) * b.front * e * 0.8;
      const arc = (q) => -Math.sin(q * Math.PI) * 5;
      const p = vue.versEcran(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + arc(f));
      const q = vue.versEcran(x0 + (x1 - x0) * f2, y0 + (y1 - y0) * f2 + arc(f2));
      ctx.moveTo(...p); ctx.lineTo(...q);
    }
    ctx.strokeStyle = "rgba(20,14,10,.6)"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.1; ctx.stroke();
  }
  ctx.restore();
}

/** La poussière des troupes qui courent. */
export function dessinerPoussiere(ctx, vue, u, temps) {
  if (u.perdue || u.vitesse < 2) return;
  const n = Math.min(16, 4 + Math.round(u.vitesse * 2));
  const c = Math.cos(u.cap), s = Math.sin(u.cap), g = numero(u.id);
  ctx.fillStyle = "#d9c69a";
  for (let i = 0; i < n; i++) {
    const vie = (temps * 0.28 + hasardCase(i, 5, g)) % 1;
    const derriere = u.profondeur / 2 + vie * u.vitesse * 5, droite = (hasardCase(i, 6, g) - 0.5) * u.front;
    const [x, y] = vue.versEcran(u.x - c * derriere - s * droite, u.y - s * derriere + c * droite);
    ctx.globalAlpha = 0.2 * (1 - vie);
    ctx.beginPath(); ctx.arc(x, y, (2.5 + vie * 7) * vue.zoom, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
