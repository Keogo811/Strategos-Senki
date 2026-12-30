// Les visages. Io et Ia : l'image fournie par Keogo, retouchée et détourée. Les généraux : repeints à l'encre d'après
// des marbres antiques (voir `jeu/portraits/LISEZMOI.md`). Tous clignent des yeux et respirent, sans plus.

const ENCRE = "#1b1416", ARGILE = "#e07f45";
const lien = (qui) => new URL(`portraits/${qui}.webp`, import.meta.url).href;
/** Taille de chaque image, le cercle du médaillon (centre et rayon), et la place des paupières : x, y, largeur, hauteur. */
const JUMEAUX = {
  io: { taille: [1392, 1500], rond: [930, 462, 468], paupieres: [854.8, 439.6, 356, 140] },
  ia: { taille: [1034, 1500], rond: [456, 424, 446], paupieres: [169.1, 434.6, 409, 136] },
};
/** Les généraux ont en plus une `plaque` (le cadrage du grand portrait) et `origine` : d'où vient ce visage. */
const GENERAUX = {
  cyrus: { taille: [900, 953], rond: [439.4, 534.6, 432.1], paupieres: [240.2, 409.4, 260, 93.7], plaque: [65.9, 7.3, 755.7, 944.7], origine: "Visage imaginé, repris du jeu libre 0\u00a0A.D. et repassé à l'encre. La couronne vient des reliefs perses." },
  leonidas: { taille: [900, 900], rond: [439.4, 448.2, 443.8], paupieres: [290, 313.4, 308.3, 93.7], plaque: [80.6, 0, 719.9, 900], origine: "Visage imaginé, repris du jeu libre 0\u00a0A.D. et repassé à l'encre." },
  epaminondas: { taille: [900, 900], rond: [457, 413.1, 413.1], paupieres: [302.3, 365.6, 283.9, 108.1], plaque: [61.5, 0, 719.8, 900], origine: "Visage imaginé, repris du jeu libre 0\u00a0A.D. et repassé à l'encre." },
  philippe: { taille: [900, 1111], rond: [492.2, 525.5, 512.2], paupieres: [528.8, 353.9, 132.4, 88.5], plaque: [13.3, 6.7, 878, 1097.6], origine: "Visage repeint d'après un marbre de Copenhague. Le nez est reconstruit, la cicatrice vient des textes." },
  alexandre: { taille: [900, 1211], rond: [450, 588.5, 530.8], paupieres: [206.9, 388.5, 393.1, 101.5], plaque: [34.6, 19.2, 830.8, 1038.5], origine: "Visage repeint d'après un marbre antique du British Museum." },
  pyrrhus: { taille: [900, 1199], rond: [456.6, 574.5, 570.8], paupieres: [408, 445.6, 316.7, 100.2], plaque: [4.4, 7.4, 891.2, 1113.6], origine: "Visage repeint d'après un marbre de Naples qu'on dit être le sien. Les cornes viennent de Plutarque." },
  hannibal: { taille: [900, 1114], rond: [438.7, 511.8, 467.9], paupieres: [337, 286.6, 116.2, 84.8], plaque: [43.9, 21.9, 804.2, 1005.3], origine: "Visage repeint d'après le buste de Capoue, qu'on lui attribue sans certitude. Le bandeau est imaginé." },
  scipion: { taille: [900, 1178], rond: [435.1, 544.8, 495.3], paupieres: [334.7, 337.5, 343.2, 101.9], plaque: [0, 31.8, 813.7, 1016.7], origine: "Visage repeint d'après une tête romaine de Copenhague, peut-être la sienne. Le nez, cassé, est reconstruit." },
  marius: { taille: [900, 1118], rond: [459, 539, 514.7], paupieres: [227.4, 265, 265.7, 116.2], plaque: [8.3, 10.4, 883.3, 1103.8], origine: "Visage repeint d'après un marbre de Munich appelé « Marius », sans preuve. Le nez, cassé, est reconstruit." },
  pompee: { taille: [900, 1122], rond: [489.1, 519.5, 519.5], paupieres: [332.6, 343.4, 327.2, 94.5], plaque: [8.1, 8.1, 883.8, 1104.4], origine: "Visage repeint d'après le marbre de Copenhague, le portrait le plus sûr de Pompée." },
  cesar: { taille: [900, 1429], rond: [460, 608.4, 556.5], paupieres: [255.2, 494.9, 471.9, 110.6], plaque: [0, 3.7, 900, 1124.8], origine: "Visage repeint d'après le César des musées du Vatican." },
  surena: { taille: [900, 1060], rond: [445.5, 534.7, 505], paupieres: [470.8, 283.7, 308.9, 155.9], plaque: [44.6, 22.3, 816.8, 1021], origine: "Visage repeint d'après la statue d'un prince parthe trouvée à Shami, en Iran. Aucun portrait de lui n'est sûr." },
  vercingetorix: { taille: [900, 900], rond: [430.7, 413.1, 413.1], paupieres: [238.2, 365.6, 322.6, 109], plaque: [72.1, 0, 719.8, 900], origine: "Visage imaginé, repris du jeu libre 0\u00a0A.D. et repassé à l'encre." },
  arminius: { taille: [900, 1104], rond: [447.1, 535, 513], paupieres: [198.6, 330.5, 240.4, 118.7], plaque: [13.9, 7.3, 872.1, 1089.8], origine: "Visage repeint d'après un marbre romain qu'on a longtemps pris pour lui. Aucun portrait de lui n'est sûr." },
};
const IMAGES = { ...JUMEAUX, ...GENERAUX };
/** Les généraux qui ont un portrait. */
export const PEINTS = Object.keys(GENERAUX);
export const origineVisage = (cle) => GENERAUX[cle]?.origine ?? "";
// Une frise de grecques en rond, comme au fond d'une coupe.
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="${ARGILE}" stroke-width="3.200"/>`).join("");

let numero = 0;
/**
 * Le portrait. `rond` : en médaillon, au fond d'une coupe. Sinon, les jumeaux sont détourés et les généraux dans un cadre.
 * Io regarde à droite, Ia à gauche.
 * Chaque découpe a son numéro : deux du même nom, dont une dans un menu caché, et le visage disparaît.
 */
export function svgPortrait(qui, { rond = true } = {}) {
  if (!(qui in IMAGES)) return "";
  const { taille: [l, h], rond: [x, y, r], paupieres: [px, py, pl, ph], plaque } = IMAGES[qui], volet = (etat) => `<image class="${etat}" href="${lien(`${qui}-${etat}`)}" x="${px}" y="${py}" width="${pl}" height="${ph}" opacity="0"/>`;
  const image = `<image href="${lien(qui)}" width="${l}" height="${h}"/>${volet("mi-clos")}${volet("clos")}`;
  if (!rond && plaque) return `<svg class="portrait plaque ${qui}" viewBox="${plaque.join(" ")}" preserveAspectRatio="xMidYMax" aria-hidden="true"><g class="souffle">${image}</g></svg>`;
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
  for (const qui of Object.keys(IMAGES)) setTimeout(() => cligner(qui), 1500 + Math.random() * 4000);
}
