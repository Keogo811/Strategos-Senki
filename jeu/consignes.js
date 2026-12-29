// Le panneau des consignes : ce qu'une troupe fera seule, sans attendre le messager.
// On clique une phrase : SI ceci, ALORS cela. Lit la partie, et ne la change que par `donnerConsigne`.
import { ACTIONS, MAX_CONSIGNES, possibles, SITUATIONS } from "../moteur/consignes.js";
import { fiche } from "../moteur/unites.js";
import { svgIcone } from "./icones.js";
import { CONSIGNES_ROMAINES, MODELES_CONSIGNES } from "./textes.js";

const $ = (id) => document.getElementById(id);
const etat = { ouvert: false, place: 0, brouillon: {} };
const ICONE_SITUATION = { ...Object.fromEntries(Object.keys(SITUATIONS).map((k) => [k, k])), releve: "releve" };

export const consignesOuvertes = () => etat.ouvert;
export function ouvrirConsignes(oui = !etat.ouvert) { etat.ouvert = oui; etat.brouillon = {}; etat.place = 0; $("panneau-consignes").dataset.cle = ""; }

/** La phrase complète d'une consigne. */
export const phrase = (c) => `Si ${SITUATIONS[c.si].nom}, ${ACTIONS[c.alors].nom}`;

/** Une consigne n'est « commune » que si toutes les troupes choisies ont la même. */
function commune(listes, i) {
  const c = listes[0]?.[i];
  return c && listes.every((l) => l[i]?.si === c.si && l[i]?.alors === c.alors) ? c : null;
}

export function brancherConsignes(partie, changer) {
  const p = $("panneau-consignes");
  p.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { place, si, alors, effacer, modele } = b.dataset;
    if (b.id === "fermer-consignes") ouvrirConsignes(false);
    else if (effacer) { partie().donnerConsigne(Number(effacer), null); etat.brouillon = {}; etat.place = Math.max(0, etat.place - 1); }
    else if (modele) { const [s, a] = modele.split("|"); partie().donnerConsigne(etat.place, { si: s, alors: a }); etat.brouillon = {}; }
    else if (place) { etat.place = Number(place); etat.brouillon = {}; }
    else if (si || alors) {
      const l = commune(partie().choisies.map((u) => partie().consignesDe(u)), etat.place);
      etat.brouillon = { si: l?.si, alors: l?.alors, ...etat.brouillon, ...(si ? { si } : { alors }) };
      if (etat.brouillon.si && etat.brouillon.alors) { partie().donnerConsigne(etat.place, etat.brouillon); etat.brouillon = {}; }
    }
    p.dataset.cle = "";
    changer();
  };
}

export function mettreAJourConsignes(partie) {
  const p = $("panneau-consignes"), choisies = partie.choisies.filter((u) => !u.fuite);
  const montrer = etat.ouvert && partie.phase !== "film" && choisies.length > 0 && !partie.etat.fin;
  p.hidden = !montrer;
  if (!montrer) { p.dataset.cle = ""; if (!choisies.length) etat.ouvert = false; return; }
  const listes = choisies.map((u) => partie.consignesDe(u)), u = choisies[0];
  const cle = JSON.stringify([choisies.map((v) => v.id), listes, etat]);
  if (p.dataset.cle === cle) return;
  p.dataset.cle = cle;
  const nombre = Math.max(...listes.map((l) => l.length));
  etat.place = Math.min(etat.place, nombre, MAX_CONSIGNES - 1);
  const actuelle = commune(listes, etat.place), choix = { si: actuelle?.si, alors: actuelle?.alors, ...etat.brouillon };
  p.querySelector("h2").textContent = choisies.length > 1 ? `${choisies.length} troupes : ce qu'elles feront seules` : `${u.nom} : ce qu'elle fera seule`;
  $("places").innerHTML = Array.from({ length: MAX_CONSIGNES }, (_, i) => {
    const c = commune(listes, i), varie = !c && listes.some((l) => l[i]);
    if (i > nombre) return "";
    const texte = c ? phrase(c) : varie ? "Différentes selon la troupe" : etat.brouillon.si && i === etat.place ? `Si ${SITUATIONS[etat.brouillon.si].nom}, …` : etat.brouillon.alors && i === etat.place ? `Si …, ${ACTIONS[etat.brouillon.alors].nom}` : "Rien de prévu";
    return `<div class="place${c?.faite ? " faite" : ""}"><button data-place="${i}" aria-pressed="${i === etat.place}"><b>${i ? "Puis" : "D'abord"}</b><span>${texte}${c?.faite ? " (déjà fait)" : ""}</span></button>${c || varie ? `<button class="effacer" data-effacer="${i}" aria-label="Retirer cette consigne" title="Retirer">×</button>` : ""}</div>`;
  }).join("");
  const pastilles = (table, quoi, icones) => possibles(table, u).map(([k, v]) => `<button data-${quoi}="${k}" aria-pressed="${choix[quoi] === k}"><i>${svgIcone(icones[k] ?? k)}</i>${v.nom}</button>`).join("");
  $("si").innerHTML = pastilles(SITUATIONS, "si", ICONE_SITUATION);
  $("alors").innerHTML = pastilles(ACTIONS, "alors", {});
  const pretes = [...(fiche(u).intervalles ? CONSIGNES_ROMAINES : []), ...MODELES_CONSIGNES[u.type]].slice(0, 5);
  $("pretes").innerHTML = pretes.map(([nom, s, a]) => `<button data-modele="${s}|${a}" title="${phrase({ si: s, alors: a })}">${nom}</button>`).join("");
}
