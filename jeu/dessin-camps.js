// Les camps vus du ciel : des tentes, une palissade, des feux. Chaque peuple campe à sa façon.
import { hasardCase } from "../moteur/bruit.js";
import { CAMPS, NOIR, OS } from "./dessin-unites.js";

const TENTES = {
  // [x, y, longueur, largeur, angle] en mètres, autour du centre
  rome: () => [-1, 0, 1].flatMap((r) => [-2, -1, 1, 2].map((c) => [c * 12.5, r * 15, 9, 6.5, 0])).concat([[0, 0, 9, 9, 0]]),
  grec: () => Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, d = 6 + 6.6 * Math.sqrt(i); return [Math.cos(a) * d, Math.sin(a) * d, 7.5, 6, a]; }),
  perse: () => [[0, 0, 15, 12, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI * 2) / 9 + 0.2; return [Math.cos(a) * 23, Math.sin(a) * 21, 9, 7.5, a + 1.57]; })],
  carthage: () => Array.from({ length: 14 }, (_, i) => [(i % 5) * 12.5 - 25 + hasardCase(i, 1, 3) * 6, Math.floor(i / 5) * 15 - 15 + hasardCase(i, 2, 3) * 6, 8, 6, hasardCase(i, 3, 3) * 3]),
  // Des huttes rondes de branches, sans rues, et les chariots autour.
  gaule: () => Array.from({ length: 12 }, (_, i) => { const a = i * 2.4 + 0.4, d = 7 + 6.4 * Math.sqrt(i); return [Math.cos(a) * d, Math.sin(a) * d * 0.9, 7, 7, a]; }),
};
/** Chaque nation campe comme son peuple parent. */
const FACON = { macedoine: "grec", epire: "grec", cesar: "rome", parthes: "perse", germains: "gaule" };
const memoire = new Map();

export function dessinerCamp(ctx, vue, c, camp, nation, { prise = 0, pris = false, temps = 0 }) {
  nation = FACON[nation] ?? nation;
  const [x, y] = vue.versEcran(c.x, c.y), z = vue.zoom, couleurs = CAMPS[camp];
  if (x < -90 * z || y < -90 * z || x > vue.largeur + 90 * z || y > vue.hauteur + 90 * z) return;
  if (!memoire.has(nation)) memoire.set(nation, TENTES[nation]());
  ctx.save();
  ctx.translate(x, y); ctx.rotate(vue.angle); ctx.scale(z, z);
  ctx.lineJoin = ctx.lineCap = "round";
  // Un sol tassé par les pas.
  ctx.fillStyle = "rgba(122,92,62,.42)"; ctx.beginPath(); ctx.roundRect(-39, -33, 78, 66, nation === "rome" ? 5 : 30); ctx.fill();
  if (nation === "rome") { // les deux rues qui se croisent
    ctx.fillStyle = "rgba(214,190,140,.55)"; ctx.fillRect(-38, 6.2, 76, 3); ctx.fillRect(-1.6, -32, 3.2, 64);
  }
  // La palissade : un trait de pieux, avec ses portes.
  ctx.beginPath(); ctx.roundRect(-39, -33, 78, 66, nation === "rome" ? 5 : 30);
  ctx.setLineDash([1.7, 1.5]); ctx.strokeStyle = NOIR; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = pris ? "#5d4630" : "#b58a54"; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  for (const [tx, ty, l, h, a] of memoire.get(nation)) {
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
    const rond = nation === "grec" || nation === "carthage" ? 2.2 : 0.8;
    ctx.fillStyle = "rgba(18,13,10,.4)"; ctx.beginPath(); ctx.roundRect(-l / 2 + 1.2, -h / 2 + 1.3, l, h, rond); ctx.fill();
    ctx.fillStyle = pris ? "#4a3a2c" : nation === "perse" ? couleurs.dore : "#e9dcb8"; ctx.strokeStyle = NOIR; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.roundRect(-l / 2, -h / 2, l, h, rond); ctx.fill(); ctx.stroke();
    // Le faîte de la toile, et un pan à l'ombre.
    ctx.fillStyle = "rgba(60,40,20,.26)"; ctx.fillRect(-l / 2, 0, l, h / 2);
    ctx.strokeStyle = pris ? "#2c2018" : couleurs.manteau; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(l / 2, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // La fumée : fine quand on y vit, épaisse et noire quand il brûle.
  const brule = pris || prise > 0.05;
  ctx.save();
  for (let i = 0; i < (brule ? 16 : 4); i++) {
    const vie = (temps * (brule ? 0.1 : 0.05) + hasardCase(i, 7, 5)) % 1, sx = (hasardCase(i, 8, 5) - 0.5) * 46, sy = (hasardCase(i, 9, 5) - 0.5) * 36;
    ctx.globalAlpha = (brule ? 0.42 : 0.2) * (1 - vie); ctx.fillStyle = brule ? "#2b2420" : "#d9d2c4";
    ctx.beginPath(); ctx.arc(x + (sx + vie * 14) * z, y + (sy - vie * 34) * z, (2 + vie * (brule ? 11 : 6)) * z, 0, 7); ctx.fill();
    if (brule && i % 2) { ctx.globalAlpha = 0.85 * (1 - vie); ctx.fillStyle = vie < 0.35 ? "#ffd25a" : "#ff6a2a"; ctx.beginPath(); ctx.arc(x + sx * z, y + (sy - vie * 9) * z, 2.6 * (1 - vie) * z, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

/** Son nom, et la prise en cours. Dessiné après l'ombre : on sait toujours où est un camp. */
export function nommerCamp(ctx, vue, c, camp, { prise = 0, pris = false, mien, nom }) {
  const [x, y] = vue.versEcran(c.x, c.y), z = vue.zoom, couleurs = CAMPS[camp], py = y + 38 * z + 8;
  ctx.save();
  ctx.font = "700 17px Cardo, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const titre = pris ? `${nom} : perdu` : prise > 0.02 ? `${nom} : on le pille !` : nom, l = ctx.measureText(titre).width + 22;
  ctx.fillStyle = "rgba(23,16,13,.9)"; ctx.fillRect(x - l / 2, py, l, 25);
  ctx.fillStyle = couleurs.plaque; ctx.fillRect(x - l / 2, py, 5, 25);
  ctx.fillStyle = pris || prise > 0.02 ? (mien ? "#ff5a30" : "#ffc81f") : OS; ctx.fillText(titre, x + 2, py + 13);
  if (prise > 0.02 && !pris) { ctx.fillStyle = NOIR; ctx.fillRect(x - l / 2, py + 25, l, 7); ctx.fillStyle = mien ? "#ff5a30" : "#ffc81f"; ctx.fillRect(x - l / 2, py + 26, l * prise, 5); }
  ctx.restore();
}
