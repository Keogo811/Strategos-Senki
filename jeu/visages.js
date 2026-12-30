// Les visages d'Io et d'Ia : l'image fournie par Keogo, retouchée et détourée (voir `jeu/portraits/LISEZMOI.md`).
const ENCRE = "#1b1416", ARGILE = "#e07f45";
const lien = (qui) => new URL(`portraits/${qui}.webp`, import.meta.url).href;
/** Taille de chaque image, puis le cercle du médaillon : centre et rayon, dans l'image. */
const IMAGES = { io: { taille: [1392, 1500], rond: [930, 462, 468] }, ia: { taille: [1018, 1500], rond: [440, 424, 446] } };
// Une frise de grecques en rond, comme au fond d'une coupe.
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="${ARGILE}" stroke-width="3.200"/>`).join("");

let numero = 0;
/**
 * Le portrait. `rond` : en médaillon, au fond d'une coupe. Io regarde à droite, Ia à gauche.
 * Chaque découpe a son numéro : deux du même nom, dont une dans un menu caché, et le visage disparaît.
 */
export function svgPortrait(qui, { rond = true } = {}) {
  const { taille: [l, h], rond: [x, y, r] } = IMAGES[qui], image = `<image href="${lien(qui)}" width="${l}" height="${h}"/>`;
  if (!rond) return `<svg class="portrait ${qui}" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMidYMax" aria-hidden="true">${image}</svg>`;
  const n = ++numero;
  return `<svg class="portrait ${qui}" viewBox="-20 15 440 440" aria-hidden="true"><defs><clipPath id="medaillon-${n}"><circle cx="200" cy="235" r="188"/></clipPath></defs><circle cx="200" cy="235" r="219" fill="${ENCRE}"/>${FRISE}<circle cx="200" cy="235" r="189" fill="#3a211a" stroke="${ARGILE}" stroke-width="4"/><g clip-path="url(#medaillon-${n})"><g transform="translate(200 235) scale(${(188 / r).toFixed(4)}) translate(${-x} ${-y})">${image}</g></g></svg>`;
}
