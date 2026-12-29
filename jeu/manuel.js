// L'aide : des gestes dessinés plutôt qu'une liste à lire.
import { svgIcone } from "./icones.js";
import { ORDRES } from "./textes.js";

const souris = (x, y, bouton) => `<g transform="translate(${x} ${y})"><rect x="-15" y="-21" width="30" height="44" rx="15" fill="#fff4d6" stroke="#17100d" stroke-width="3"/>
<path d="${bouton === "gauche" ? "M-15-2V-6A15 15 0 0 1 0-21V-2z" : bouton === "droit" ? "M15-2V-6A15 15 0 0 0 0-21V-2z" : "M-4-15h8v11h-8z"}" fill="#e07f45" stroke="#17100d" stroke-width="3"/><path d="M-15-2H15" stroke="#17100d" stroke-width="3"/></g>`;
const troupe = (x, y, couleur = "#c3221c", r = 0) => `<rect x="${x - 7}" y="${y - 22}" width="14" height="44" rx="2" fill="${couleur}" stroke="#17100d" stroke-width="2.5" transform="rotate(${r} ${x} ${y})"/>`;
const fleche = (d, couleur) => `<path d="${d}" fill="none" stroke="#17100d" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${couleur}" stroke-width="5" stroke-linecap="round"/>`;
const pointe = (x, y, couleur, r = 0) => `<path d="M-9-9L9 0L-9 9z" transform="translate(${x} ${y}) rotate(${r})" fill="${couleur}" stroke="#17100d" stroke-width="2.5"/>`;
const cadre = (contenu) => `<svg viewBox="0 0 300 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${contenu}</svg>`;

const GESTES = [
  ["Choisir", "Clic gauche. Glisse pour en entourer plusieurs.",
    cadre(`${troupe(86, 56)}${troupe(120, 56)}${troupe(154, 56)}<rect x="62" y="20" width="116" height="72" fill="#fff4d633" stroke="#fff" stroke-width="3"/>${souris(232, 56, "gauche")}`)],
  ["Envoyer", "Clic droit sur le sol.",
    cadre(`${troupe(50, 56)}${fleche("M66 56H164", ORDRES.marcher.couleur)}${pointe(172, 56, ORDRES.marcher.couleur)}${souris(238, 56, "droit")}`)],
  ["Dessiner son chemin", "Clic droit, et glisse.",
    cadre(`${troupe(40, 74)}${fleche("M56 74C96 74 92 30 132 30S172 62 190 62", ORDRES.marcher.couleur)}${pointe(196, 63, ORDRES.marcher.couleur, 8)}${souris(248, 56, "droit")}`)],
  ["Attaquer", "Ordre Charger, puis clic droit sur l'ennemi.",
    cadre(`${troupe(44, 56)}${fleche("M60 56H140", ORDRES.charger.couleur)}${pointe(148, 56, ORDRES.charger.couleur)}${troupe(172, 56, "#24408f")}${souris(240, 56, "droit")}`)],
  ["Former une ligne", "Plusieurs troupes, puis clic droit glissé.",
    cadre(`${troupe(38, 40)}${troupe(58, 56)}${troupe(38, 78)}${fleche("M150 14V98", ORDRES.marcher.couleur)}<g opacity=".75">${troupe(150, 26)}</g>${troupe(150, 56)}${troupe(150, 86)}${souris(238, 56, "droit")}`)],
  ["Bouger la carte", "Molette : zoom. Molette enfoncée : déplacer. Avec Maj : tourner.",
    cadre(`<path d="M52 34L150 22L166 80L60 92z" fill="#b9a86a" stroke="#17100d" stroke-width="3"/>${fleche("M182 34A46 46 0 0 1 182 80", "#fff4d6")}${pointe(180, 84, "#fff4d6", 130)}${souris(244, 56, "molette")}`)],
];

export function remplirManuel() {
  document.getElementById("gestes").innerHTML = GESTES.map(([titre, texte, dessin]) => `<li>${dessin}<b>${titre}</b><span>${texte}</span></li>`).join("");
  document.getElementById("cinq-ordres").innerHTML = Object.entries(ORDRES).map(([type, o]) => `<div style="--couleur-ordre:${o.couleur}"><span class="rond">${svgIcone(type)}</span><b>${o.nom}</b>${o.effet}</div>`).join("");
}

// ---------- Comment on gagne ----------
// Huit idées, une image chacune. Les chiffres viennent du moteur : si on les change là-bas, on les change ici.
const NOIR = "#17100d", OS = "#fff4d6", OR = "#ffc81f", IO = "#b81d18", IA = "#23449c";
const texte = (x, y, t, taille = 17, couleur = OS) => `<text x="${x}" y="${y}" font-size="${taille}" font-weight="700" fill="${couleur}" stroke="${NOIR}" stroke-width="4" paint-order="stroke" text-anchor="middle">${t}</text>`;
const rang = (x, y, l, couleur, r = 0, p = 15) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-p / 2}" y="${-l / 2}" width="${p}" height="${l}" rx="2" fill="${couleur}" stroke="${NOIR}" stroke-width="3"/><path d="M${p / 2 + 2} -5L${p / 2 + 8} 0L${p / 2 + 2} 5" fill="none" stroke="${NOIR}" stroke-width="3"/></g>`;
const etoile = (x, y, k = 1) => `<path d="M0-11L3.200-3.800 11-3 5.200 2.300 6.800 10 0 6-6.800 10-5.200 2.300-11-3-3.200-3.800z" transform="translate(${x} ${y}) scale(${k})" fill="${OR}" stroke="${NOIR}" stroke-width="3" paint-order="stroke"/>`;
const pointille = (d, c = OR) => `<path d="${d}" fill="none" stroke="${NOIR}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 10"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round" stroke-dasharray="1 10"/>`;
const dore = (d, c = OS) => `<path d="${d}" fill="none" stroke="${NOIR}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`;
const scene = (contenu) => `<svg viewBox="0 0 360 170" aria-hidden="true"><rect width="360" height="170" fill="#8f8a52"/><path d="M0 140C80 120 150 160 230 138S330 120 360 132V170H0z" fill="#7f7a45"/>${contenu}</svg>`;
const barre = (x, y, v, c) => `<rect x="${x - 21}" y="${y - 4}" width="42" height="8" fill="${NOIR}"/><rect x="${x - 19}" y="${y - 2}" width="${38 * v}" height="4" fill="${c}"/>`;

const REGLES = [
  ["L'ordre voyage à cheval", "Au premier tour, tout le monde connaît ton plan. Ensuite, un cavalier porte chaque ordre depuis ton général. Une troupe loin de lui attend plus longtemps, et suit l'ancien ordre jusque-là.",
    scene(`${rang(70, 84, 56, IO)}${etoile(70, 38)}${rang(136, 42, 44, IO)}${rang(296, 122, 48, IO)}${pointille("M84 80L122 52")}${pointille("M88 92L276 118")}${texte(122, 86, "25 s")}${texte(196, 94, "60 s", 20, OR)}`)],
  ["Prévois avant, corrige peu", "Un tour dure deux à cinq minutes de bataille, selon ton grade. On ne change rien pendant ce temps. Trace des chemins longs, garde une réserve, et laisse des consignes : « si… alors… ».",
    scene(`${rang(52, 60, 50, IO)}${rang(52, 122, 50, IO)}${dore("M66 60C130 58 150 20 226 26S300 52 306 70")}${dore("M297 62L306 72L313 60")}${dore("M66 122H176")}${dore("M168 114L177 122L168 130")}<g transform="translate(196 92)"><rect width="126" height="42" rx="3" fill="${OS}" stroke="${NOIR}" stroke-width="3"/><text x="63" y="27" font-size="16" font-weight="700" text-anchor="middle" fill="${NOIR}">si… alors…</text></g>`)],
  ["On ne tue pas une armée, on l'effraie", "La barre sous chaque enseigne est son courage. Il baisse avec les pertes, la fatigue, et les voisins qui fuient. À la fin, elle court, et c'est dans la poursuite qu'on meurt le plus.",
    scene(`${rang(120, 84, 76, IO)}${rang(152, 84, 76, IA, 180)}${barre(120, 140, 0.86, "#a5d94f")}${barre(156, 140, 0.22, "#ff4326")}${Array.from({ length: 22 }, (_, i) => `<circle cx="${220 + ((i * 47) % 110)}" cy="${26 + ((i * 31) % 100)}" r="4.500" fill="#6f95dc" stroke="${NOIR}" stroke-width="2"/>`).join("")}`)],
  ["De face, de côté, de dos", "De face, deux lignes peuvent se pousser longtemps. De côté, on tue presque deux fois plus, et la peur s'installe. De dos, une troupe tient rarement. Fixe l'ennemi avec une ligne, et contourne avec une autre.",
    scene(`${rang(150, 84, 80, IO)}${rang(182, 84, 80, IA, 180)}${rang(182, 146, 34, IO, -90)}${dore("M66 146C100 160 130 160 150 152")}${rang(290, 78, 46, IO, 180)}${dore("M270 78H214")}${dore("M222 70L213 78L222 86")}`)],
  ["Ton général pèse lourd", "Avant la bataille, tu le mets où tu veux. Sa troupe perd courage deux fois moins vite et se reforme bien plus tôt. Mais s'il meurt, toute l'armée tremble et chaque ordre met 75 secondes de plus.",
    scene(`${rang(96, 84, 60, IO)}${rang(150, 84, 72, IO)}${rang(204, 84, 60, IO)}${etoile(150, 32, 1.500)}${barre(96, 134, 0.6, "#ffc81f")}${barre(150, 138, 0.96, "#a5d94f")}${barre(204, 134, 0.6, "#ffc81f")}`)],
  ["Le souffle s'use", "Courir, monter, se battre : tout fatigue. Des hommes épuisés frappent mal et fuient vite. Garde des troupes fraîches derrière, et fais-les prendre la relève.",
    scene(`${rang(196, 84, 80, IO)}${rang(228, 84, 80, IA, 180)}${rang(92, 84, 80, IO)}${dore("M112 70H168")}${dore("M160 62L169 70L160 78")}${dore("M168 104H114")}${dore("M122 96L113 104L122 112")}`)],
  ["Le terrain choisit son camp", "Frapper vers le bas aide, monter épuise. Un bois défait les rangs serrés mais protège les légers. Une rivière ne se passe qu'au gué, et mal.",
    scene(`<path d="M20 150C70 40 150 20 200 40S300 130 350 146V170H20z" fill="#a39a5c" stroke="${NOIR}" stroke-width="2"/><path d="M70 122C110 66 160 52 196 62S270 124 300 136M104 128C132 96 164 84 190 92S236 126 254 136" fill="none" stroke="#6d6637" stroke-width="2"/>${rang(150, 62, 44, IO, 30)}${rang(262, 118, 44, IA, 208)}${dore("M168 74L224 104")}${dore("M213 105L225 105L220 94")}`)],
  ["Garde ton camp", "Un camp pris fait trembler toute l'armée, mais seulement au tour suivant. Et ceux qui pillent perdent leurs rangs : c'est le moment de les frapper.",
    scene(`<rect x="206" y="38" width="122" height="92" rx="20" fill="#6e5236" stroke="${NOIR}" stroke-width="4"/>${[[236, 62], [270, 58], [302, 66], [244, 96], [280, 92], [304, 108], [262, 114]].map(([x, y]) => `<path d="M${x - 11} ${y + 8}L${x} ${y - 9}L${x + 11} ${y + 8}z" fill="${OS}" stroke="${NOIR}" stroke-width="2.500"/>`).join("")}${rang(112, 84, 50, IA)}${dore("M130 84H188")}${dore("M180 76L189 84L180 92")}`)],
];

/** La page « Comment on gagne » de la bibliothèque. */
export const REGLES_DU_JEU = () => `<div class="regles">${REGLES.map(([t, d, image], i) => `<article style="--i:${i}">${image}<h3>${t}</h3><p>${d}</p></article>`).join("")}</div>`;
