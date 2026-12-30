// Les visages. Io et Ia : l'image fournie par Keogo, retouchée et détourée (voir `jeu/portraits/LISEZMOI.md`).
// Les généraux : dessinés dans `portraits-generaux.js`. Tous clignent des yeux et respirent, sans plus.
import { PEINTS, svgGeneral } from "./portraits-generaux.js";

const ENCRE = "#1b1416", ARGILE = "#e07f45";
const lien = (qui) => new URL(`portraits/${qui}.webp`, import.meta.url).href;
/** Taille de chaque image, le cercle du médaillon (centre et rayon), et la place des paupières : x, y, largeur, hauteur. */
const IMAGES = {
  io: { taille: [1392, 1500], rond: [930, 462, 468], paupieres: [854.8, 439.6, 356, 140] },
  ia: { taille: [1034, 1500], rond: [456, 424, 446], paupieres: [169.1, 434.6, 409, 136] },
};
// Une frise de grecques en rond, comme au fond d'une coupe.
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="${ARGILE}" stroke-width="3.200"/>`).join("");

let numero = 0;
/**
 * Le portrait. `rond` : en médaillon, au fond d'une coupe. Io regarde à droite, Ia à gauche.
 * Chaque découpe a son numéro : deux du même nom, dont une dans un menu caché, et le visage disparaît.
 */
export function svgPortrait(qui, { rond = true } = {}) {
  if (!(qui in IMAGES)) return svgGeneral(qui, { rond });
  const { taille: [l, h], rond: [x, y, r], paupieres: [px, py, pl, ph] } = IMAGES[qui], volet = (etat) => `<image class="${etat}" href="${lien(`${qui}-${etat}`)}" x="${px}" y="${py}" width="${pl}" height="${ph}" opacity="0"/>`;
  const image = `<image href="${lien(qui)}" width="${l}" height="${h}"/>${volet("mi-clos")}${volet("clos")}`;
  if (!rond) return `<svg class="portrait entier ${qui}" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMidYMax" aria-hidden="true">${image}</svg>`;
  const n = ++numero;
  return `<svg class="portrait ${qui}" viewBox="-20 15 440 440" aria-hidden="true"><defs><clipPath id="medaillon-${n}"><circle cx="200" cy="235" r="188"/></clipPath></defs><circle cx="200" cy="235" r="219" fill="${ENCRE}"/>${FRISE}<circle cx="200" cy="235" r="189" fill="#3a211a" stroke="${ARGILE}" stroke-width="4"/><g clip-path="url(#medaillon-${n})"><g transform="translate(200 235) scale(${(188 / r).toFixed(4)}) translate(${-x} ${-y})">${image}</g></g></svg>`;
}

// ---------- Un peu de vie ----------
/** Trois images, comme dans un dessin animé : à demi, fermé, à demi. */
const CLIN = [["mi", 45], ["ferme", 85], ["mi", 55], [null, 0]];
function cligner(qui, i = 0) {
  const [etat, duree] = CLIN[i];
  for (const s of document.querySelectorAll(`svg.portrait.${qui}`)) { s.classList.toggle("mi", etat === "mi"); s.classList.toggle("ferme", etat === "ferme"); }
  if (i < CLIN.length - 1) setTimeout(() => cligner(qui, i + 1), duree);
  else setTimeout(() => cligner(qui), (qui === "io" ? 3800 : 2600) + Math.random() * 4200); // Io cligne moins souvent
}
/** À appeler une fois. Rien ne bouge si l'ordinateur demande moins de mouvement. */
export function animerVisages() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const qui of [...Object.keys(IMAGES), ...PEINTS]) setTimeout(() => cligner(qui), 1500 + Math.random() * 4000);
}
