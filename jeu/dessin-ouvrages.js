// Ce que les hommes ont construit, vu du ciel : fossés, pieux, murs, tours et machines.
// Les machines sont des images (jeu/engins, voir LISEZMOI.md) ; tout le reste est tracé ici.
import { hasardCase } from "../moteur/bruit.js";
import { OUVRAGES } from "../moteur/ouvrages.js";
import { CAMPS, NOIR, OS } from "./dessin-unites.js";

const TAILLES = { scorpion: 9, baliste: 14, belier: 17, tourmobile: 18, tour: 17 }; // mètres sur la carte, un peu plus grand que nature
const images = new Map();
function image(type, changer) {
  if (!images.has(type)) { const i = new Image(); i.src = new URL(`./engins/${type}.webp`, import.meta.url); images.set(type, i); }
  const i = images.get(type);
  if (i.complete && i.naturalWidth) return i;
  if (changer) i.addEventListener("load", changer, { once: true });
  return null;
}

/** Un trait épais avec son bord d'encre. */
function trait(ctx, l, couleur, largeur, encre = 2) {
  ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(l / 2, 0);
  if (encre) { ctx.strokeStyle = NOIR; ctx.lineWidth = largeur + encre; ctx.stroke(); }
  ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.stroke();
}
const pieux = (ctx, l, g, pas, faire) => { const n = Math.max(2, Math.round(l / pas)); for (let i = 0; i <= n; i++) faire(-l / 2 + (l * i) / n, hasardCase(i, g, 71), i); };

const LIGNES = {
  fosse(ctx, l, o) {
    ctx.lineCap = "round";
    trait(ctx, l, "rgba(196,164,112,.75)", 8, 0); trait(ctx, l, "#4a3420", 5, 0.8); trait(ctx, l * 0.98, "#23170f", 2.6, 0);
    if (o.comble) { ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 4.6 * o.comble; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.stroke(); }
  },
  barricade(ctx, l, o, g) { // des arbres couchés, branches vers l'ennemi
    ctx.lineCap = "round";
    pieux(ctx, l, g, 3.4, (x, h, i) => {
      const a = (h - 0.5) * 0.9 + Math.PI / 2, t = 4.6 + h * 2.6, dx = Math.cos(a) * t, dy = Math.sin(a) * t * 0.62;
      ctx.beginPath(); ctx.moveTo(x - dx / 2, dy * 0.8); ctx.lineTo(x + dx / 2, -dy);
      for (const k of [0.3, 0.6, 0.85]) { const px = x - dx / 2 + dx * k, py = dy * 0.8 - dy * 1.8 * k; ctx.moveTo(px, py); ctx.lineTo(px + 1.5 * (i % 2 ? 1 : -1), py - 1.6); ctx.moveTo(px, py); ctx.lineTo(px - 1.4, py - 1.2); }
      ctx.strokeStyle = NOIR; ctx.lineWidth = 1.7; ctx.stroke(); ctx.strokeStyle = h > 0.5 ? "#8b6b43" : "#6f5434"; ctx.lineWidth = 0.95; ctx.stroke();
    });
  },
  palissade(ctx, l, o, g) {
    trait(ctx, l, "#8d6d45", 3.6, 1);
    pieux(ctx, l, g, 1.45, (x, h) => { ctx.beginPath(); ctx.arc(x, (h - 0.5) * 0.7, 0.86, 0, 7); ctx.fillStyle = NOIR; ctx.fill(); ctx.beginPath(); ctx.arc(x - 0.12, (h - 0.5) * 0.7 - 0.12, 0.58, 0, 7); ctx.fillStyle = h > 0.5 ? "#d9b57a" : "#bd9458"; ctx.fill(); });
  },
  rempart(ctx, l, o, g) { // terre battue, chemin de ronde, créneaux
    trait(ctx, l, "#7d6a3e", 9, 1.2); trait(ctx, l, "#a08a55", 6.4, 0); trait(ctx, l, "#c8a26a", 3.2, 0.7);
    ctx.strokeStyle = "rgba(60,38,18,.55)"; ctx.lineWidth = 0.4; ctx.beginPath(); for (let x = -l / 2 + 1; x < l / 2; x += 1.8) { ctx.moveTo(x, -1.5); ctx.lineTo(x, 1.5); } ctx.stroke();
    for (const c of [-2.4, 2.4]) pieux(ctx, l, g + c, 2.5, (x) => { ctx.fillStyle = NOIR; ctx.fillRect(x - 1, c - 0.85, 2, 1.7); ctx.fillStyle = "#e0bd84"; ctx.fillRect(x - 0.65, c - 0.5, 1.3, 1); });
  },
  muraille(ctx, l, o, g) {
    trait(ctx, l + 1, "#8f8877", 9, 1.6); trait(ctx, l + 1, "#c9c0aa", 5.6, 0.8);
    ctx.strokeStyle = "rgba(60,50,38,.4)"; ctx.lineWidth = 0.4; ctx.beginPath(); pieux(ctx, l, g, 3.1, (x, h) => { ctx.moveTo(x + h, -2.6); ctx.lineTo(x + h, 0); ctx.moveTo(x + 1.5, 0); ctx.lineTo(x + 1.5, 2.6); }); ctx.moveTo(-l / 2, 0); ctx.lineTo(l / 2, 0); ctx.stroke();
    for (const c of [-3.7, 3.7]) pieux(ctx, l, g, 3.6, (x) => { ctx.fillStyle = NOIR; ctx.fillRect(x - 1.3, c - 1.05, 2.6, 2.1); ctx.fillStyle = "#e4dcc6"; ctx.fillRect(x - 0.9, c - 0.65, 1.8, 1.3); });
  },
  porte(ctx, l) {
    trait(ctx, l + 1, "#8f8877", 10, 1.6);
    ctx.fillStyle = NOIR; ctx.fillRect(-7.6, -4.4, 15.2, 8.8); ctx.fillStyle = "#7a522b"; ctx.fillRect(-7, -3.8, 14, 7.6);
    ctx.strokeStyle = "#2c1a0d"; ctx.lineWidth = 0.6; ctx.beginPath(); for (let x = -5; x < 6; x += 2) { ctx.moveTo(x, -3.8); ctx.lineTo(x, 3.8); } ctx.stroke();
    for (const s of [-1, 1]) { ctx.fillStyle = NOIR; ctx.fillRect(s * 10 - 4.4, -6.4, 8.8, 12.8); ctx.fillStyle = "#c9c0aa"; ctx.fillRect(s * 10 - 3.7, -5.7, 7.4, 11.4); ctx.fillStyle = "#a59c86"; ctx.fillRect(s * 10 - 2.2, -4.2, 4.4, 8.4); }
  },
};

/** Ce qui reste d'un mur ouvert. */
function gravats(ctx, l, o, g) {
  const pierre = OUVRAGES[o.type].mur;
  for (let i = 0; i < 26; i++) {
    const x = (hasardCase(i, g, 91) - 0.5) * l, y = (hasardCase(i, g, 92) - 0.5) * 11, r = 0.5 + hasardCase(i, g, 93) * (pierre ? 1.7 : 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(hasardCase(i, g, 94) * 6);
    ctx.fillStyle = NOIR; ctx.fillRect(-r * (pierre ? 1 : 2.4) - 0.3, -r * 0.6 - 0.3, r * (pierre ? 2 : 4.8) + 0.6, r * 1.2 + 0.6);
    ctx.fillStyle = pierre ? "#b9b09a" : "#9a7646"; ctx.fillRect(-r * (pierre ? 1 : 2.4), -r * 0.6, r * (pierre ? 2 : 4.8), r * 1.2);
    ctx.restore();
  }
}

const hors = (vue, x, y, m) => x < -m || y < -m || x > vue.largeur + m || y > vue.hauteur + m;

/**
 * `liste` : les ouvrages à cet instant. `camp` : le joueur, qui voit ses propres pièges.
 * `dessus` : faux pour ce qui est au sol (sous les hommes), vrai pour les tours et les machines.
 */
export function dessinerOuvrages(ctx, vue, liste, camp, { dessus = false, temps = 0, changer, tout = false }) {
  const z = vue.zoom;
  for (const o of liste) {
    const m = OUVRAGES[o.type];
    if (!m || o.type === "falaise" || (m.forme === "point") !== dessus) continue;
    const [x, y] = vue.versEcran(o.x, o.y);
    if (hors(vue, x, y, 40 * z)) continue;
    const g = Number(String(o.id ?? "o0").slice(1)) || 0;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = "round"; ctx.lineCap = "butt";
    if (m.forme === "ligne") {
      ctx.rotate(vue.angle + Math.atan2(o.y2 - o.y1, o.x2 - o.x1)); ctx.scale(z, z);
      const l = Math.hypot(o.x2 - o.x1, o.y2 - o.y1) + 0.6;
      if (!o.debout) gravats(ctx, l, o, g);
      else {
        LIGNES[o.type]?.(ctx, l, o, g);
        const k = o.k ?? 1;
        if (k < 0.92) { // les coups se voient : le bois manque, la pierre se fend
          ctx.fillStyle = `rgba(23,16,13,${0.75 * (1 - k)})`;
          for (let i = 0; i < 6; i++) { const cx = (hasardCase(i, g, 81) - 0.5) * l * 0.8; ctx.beginPath(); ctx.ellipse(cx, (hasardCase(i, g, 82) - 0.5) * 5, 1 + 2.6 * (1 - k), 0.8 + 1.8 * (1 - k), i, 0, 7); ctx.fill(); }
        }
      }
    } else if (m.forme === "zone") {
      if (o.camp !== camp && !o.vu && !tout) { ctx.restore(); continue; }
      ctx.rotate(vue.angle); ctx.scale(z, z); ctx.globalAlpha = o.debout ? 1 : 0.45;
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4, d = m.rayon * Math.sqrt((i + 0.5) / 46) * 0.95, px = Math.cos(a) * d, py = Math.sin(a) * d;
        ctx.beginPath(); ctx.arc(px, py, 1.35, 0, 7); ctx.fillStyle = "rgba(38,24,12,.85)"; ctx.fill();
        ctx.beginPath(); ctx.moveTo(px - 0.9, py + 0.5); ctx.lineTo(px + 0.7, py - 0.8); ctx.strokeStyle = "#d9b57a"; ctx.lineWidth = 0.55; ctx.stroke();
      }
    } else {
      const c = CAMPS[o.camp] ?? CAMPS.io, t = Math.max(TAILLES[o.type] * z, 25), im = image(o.type, changer);
      ctx.fillStyle = "rgba(14,10,8,.36)"; ctx.beginPath(); ctx.ellipse(t * 0.07, t * 0.1, t * 0.5, t * 0.46, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.rotate(vue.angle + (o.cap ?? (o.camp === "ia" ? Math.PI : 0)) - Math.PI / 2);
      if (!o.debout) ctx.globalAlpha = 0.5;
      if (im) ctx.drawImage(im, -t / 2, -t / 2, t, t);
      ctx.restore();
      if (o.debout) { // un fanion : à qui est cette machine ?
        const p = Math.max(5, t * 0.24);
        ctx.fillStyle = NOIR; ctx.fillRect(t * 0.34, -t * 0.5 - p, 1.8, p * 1.7);
        ctx.beginPath(); ctx.moveTo(t * 0.34 + 1, -t * 0.5 - p); ctx.lineTo(t * 0.34 + p * 1.5, -t * 0.5 - p * 0.55 + Math.sin(temps * 5 + g) * 1.2); ctx.lineTo(t * 0.34 + 1, -t * 0.5 - p * 0.1); ctx.closePath();
        ctx.strokeStyle = NOIR; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = c.plaque; ctx.fill();
        if ((o.k ?? 1) < 0.96) { ctx.fillStyle = NOIR; ctx.fillRect(-t / 2, t * 0.52, t, 5); ctx.fillStyle = o.k > 0.4 ? "#ffc81f" : "#ff5a30"; ctx.fillRect(-t / 2 + 1, t * 0.52 + 1, (t - 2) * o.k, 3); }
      }
    }
    // Le feu, quand on l'y a mis.
    if (o.feu || (m.bois && (o.k ?? 1) < 0.45 && o.debout)) flammes(ctx, m.forme === "ligne" ? 1 : z, temps, g);
    ctx.restore();
  }
}

function flammes(ctx, z, temps, g) {
  for (let i = 0; i < 9; i++) {
    const vie = (temps * 0.55 + hasardCase(i, g, 61)) % 1, x = (hasardCase(i, g, 62) - 0.5) * 13 * z;
    ctx.globalAlpha = 0.85 * (1 - vie); ctx.fillStyle = vie < 0.3 ? "#ffe07a" : vie < 0.6 ? "#ff8a2a" : "#3a302a";
    ctx.beginPath(); ctx.arc(x, -vie * 13 * z, (2.8 - vie * 1.4) * z, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Les traits des tours et des machines : quelques flèches, un long carreau, ou une pierre et sa poussière. */
export function dessinerTirs(ctx, vue, lancers, ouvrages, poses, t) {
  if (!lancers.some((l) => l.de[0] === "o")) return;
  const parId = new Map([...ouvrages, ...poses].map((u) => [u.id, u]));
  ctx.save(); ctx.lineCap = "round";
  for (const l of lancers) {
    if (l.de[0] !== "o") continue;
    const a = parId.get(l.de), b = parId.get(l.vers), pierre = l.arme === "blocs", duree = pierre ? 4.2 : l.arme === "traits" ? 1.6 : 3.4, k = (t - l.t) / duree;
    if (!a || !b || k < 0 || k > (pierre ? 1.5 : 1)) continue;
    const point = (q, dx = 0, dy = 0) => { const [x, y] = vue.versEcran(a.x + (b.x + dx - a.x) * q, a.y + (b.y + dy - a.y) * q); return [x, y - Math.sin(Math.min(1, q) * Math.PI) * (pierre ? 46 : l.arme === "traits" ? 4 : 18) * vue.zoom]; };
    if (pierre && k > 1) { const [x, y] = point(1), e = (k - 1) * 2; ctx.globalAlpha = 0.7 * (1 - e); ctx.fillStyle = "#d8c49a"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i) * e * 13 * vue.zoom, y + Math.sin(i * 1.7) * e * 9 * vue.zoom, (1.5 + e * 4) * vue.zoom, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; continue; }
    if (pierre) { const [x, y] = point(k), r = Math.max(2.4, 1.3 * vue.zoom); ctx.fillStyle = NOIR; ctx.beginPath(); ctx.arc(x, y, r + 1.2, 0, 7); ctx.fill(); ctx.fillStyle = "#cfc6b0"; ctx.beginPath(); ctx.arc(x - 0.4, y - 0.4, r, 0, 7); ctx.fill(); continue; }
    ctx.beginPath();
    for (let i = 0; i < (l.arme === "traits" ? 1 : 7); i++) { const dx = (i - 3) * (l.arme === "traits" ? 0 : 5), q = Math.max(0, k - i * 0.03); ctx.moveTo(...point(q, dx, dx * 0.4)); ctx.lineTo(...point(Math.min(1, q + 0.06), dx, dx * 0.4)); }
    ctx.strokeStyle = NOIR; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = OS; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();
}

/** Une vignette pour le menu de construction. */
export function vignette(toile, type) {
  const ctx = toile.getContext("2d"), m = OUVRAGES[type], faux = { largeur: toile.width, hauteur: toile.height, zoom: m.forme === "ligne" ? toile.width / 30 : m.forme === "zone" ? toile.width / 60 : (toile.width * 0.72) / TAILLES[type], angle: 0, versEcran: (x, y) => [toile.width / 2 + x, toile.height / 2 + y] };
  const peindre = () => { ctx.clearRect(0, 0, toile.width, toile.height); dessinerOuvrages(ctx, faux, [{ type, camp: "io", id: "o3", x: 0, y: 0, x1: -13, y1: 0, x2: 13, y2: 0, debout: true, cap: 0, k: 1 }], "io", { dessus: m.forme === "point", changer: peindre }); };
  peindre();
}
