// La frise du menu : deux files de guerriers qui marchent l'une vers l'autre sans jamais se rejoindre.
// Dessinés comme sur les vases : tout de profil, l'argile sur le vernis, les détails gravés en noir.
import { plaqueEtBlason } from "./emblemes.js";

const NOIR = "#17100d", ARGILE = "#e07f45";
const JAMBE = "M-8 -6C-11 12 -8 25 -5 35C-9 46 -9 57 -5 70L-7 77H14L12 71.500L4.500 69C8 56 9 46 6 35C10 23 11 9 9 -6z";
const GREVE = "M-5.500 37C-8.500 48 -8 58 -4.500 69M5.500 37C8 47 7 57 4 68";
const CASQUE = "M-15 21C-21 8 -21 -11 -8 -19C5 -26 19 -18 21 -4L22 5L17.500 6L20 24L10.500 21L8 8C6 4.500 2 4.500 1 8L2 24C-4 26 -11 25 -15 21z";
const CIMIER = "M21 -20C12 -40 -18 -41 -30 -17C-37 -3 -36 14 -42 30C-30 21 -26 6 -21 -5C-13 -19 4 -24 21 -20z";

/** Un guerrier qui marche vers la droite, les pieds à y = 200. `i` décale son pas de celui du voisin. */
function guerrier(modele, camp, i) {
  const [plaque, blason] = plaqueEtBlason(modele, camp), pas = `style="animation-delay:${(-(i % 5) * 0.19 - (i % 2) * 0.7).toFixed(2)}s"`;
  const jambe = (c, x, arriere) => `<g class="jambe ${c}" ${pas}><path d="${JAMBE}" transform="translate(${x} 124)" fill="${arriere ? "#b9632f" : ARGILE}" stroke="${NOIR}" stroke-width="2"/><path d="${GREVE}" transform="translate(${x} 124)" fill="none" stroke="${NOIR}" stroke-width="1.600"/></g>`;
  return `<g class="corps" ${pas}>
    ${jambe("a", 44, true)}
    <path d="M30 62C14 74 6 104 4 138L16 132L24 140L38 128z" fill="${camp.manteau}" stroke="${NOIR}" stroke-width="2"/>
    ${jambe("b", 52, false)}
    <path d="M32 60H66L72 104H26z" fill="${ARGILE}" stroke="${NOIR}" stroke-width="2"/>
    <path d="M27 100H71L78 128H20z" fill="${ARGILE}" stroke="${NOIR}" stroke-width="2"/><path d="M31 102L27 127M39 102L37 127M47 102V127M55 102L57 127M63 102L68 127" stroke="${NOIR}" stroke-width="1.800"/>
    <path d="M12 158L106 -22" stroke="${NOIR}" stroke-width="6.500"/><path d="M12 158L106 -22" stroke="#d8b377" stroke-width="3.200"/><path d="M104 -18L98 -34L114 -54L116 -28z" fill="#f4ead0" stroke="${NOIR}" stroke-width="2" stroke-linejoin="round"/>
    <path d="${CIMIER}" transform="translate(52 34)" fill="${camp.manteau}" stroke="${NOIR}" stroke-width="2"/><path d="M-26 -17C-33 -3 -31 12 -36 22M-17 -26C-26 -14 -25 0 -30 12" transform="translate(52 34)" fill="none" stroke="${NOIR}" stroke-width="1.300"/>
    <path d="${CASQUE}" transform="translate(52 34)" fill="${ARGILE}" stroke="${NOIR}" stroke-width="2"/><path d="M6 -4C10.500 -8.500 17 -7.500 19.500 -2.500C15 0.500 10 0.500 6 -4zM-13 -5C-4 -14 8 -14 18 -10" transform="translate(52 34)" fill="${NOIR}" stroke="${NOIR}" stroke-width="1.200" fill-rule="evenodd"/>
    <g transform="translate(62 88) scale(1.320) translate(-24 -24)"><path d="${plaque}" fill="${camp.plaque}" stroke="${NOIR}" stroke-width="7"/><path d="${plaque}" fill="${camp.plaque}" stroke="${ARGILE}" stroke-width="3.400"/>${blason}</g>
  </g>`;
}

const FILE = ["hoplites", "spartiates", "epilectes", "libyens", "hoplites", "triarii", "gaulois", "immortels", "principes", "spartiates", "hoplites", "iberes"];

/** La frise entière. `n` guerriers de chaque côté. */
export function svgFrise(io, ia, n = 10) {
  const PAS = 98, large = 2 * n * PAS + 190, moitie = (camp, decale) => Array.from({ length: n }, (_, i) => `<g transform="translate(${(n - 1 - i) * PAS} 0)">${guerrier(FILE[(i + decale) % FILE.length], camp, i + decale)}</g>`).reverse().join("");
  return `<svg viewBox="0 -60 ${large} 264" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${moitie(io, 0)}<g transform="translate(${large} 0) scale(-1 1)">${moitie(ia, 1)}</g></svg>`;
}
