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
