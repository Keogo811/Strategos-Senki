// Le menu : choisir une bataille, une carte, une armée, ou lire. Il ne connaît pas la partie :
// il rend des choix, et c'est tout.
import { NATIONS } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { carteAuHasard, CARTES, LIBRES } from "../cartes/index.js";
import { FORCES } from "../ia/regles.js";
import { effectifReel, profil } from "../moteur/armees.js";
import { GRADES } from "../moteur/grades.js";
import { creerUnite, fiche } from "../moteur/unites.js";
import { MUNITIONS } from "../moteur/combat.js";
import { MATERIELS, NIVEAUX } from "../moteur/qualite.js";
import { ANECDOTES, THEMES } from "./anecdotes.js";
import { CAMPS } from "./dessin-unites.js";
import { svgEmbleme } from "./emblemes.js";
import { dessinerHommes } from "./figurines.js";
import { svgIcone } from "./icones.js";
import { svgPortrait } from "./visages.js";
import { regler, reglages } from "./reglages.js";
import { hommes } from "./textes.js";

const $ = (id) => document.getElementById(id);
const majuscule = (t) => t[0].toUpperCase() + t.slice(1);
const apercu = (cle) => `cartes/apercus/${cle}.webp`;
const bouton = (nom, valeur, texte, coche) => `<label><input type="radio" name="${nom}" value="${valeur}"${coche ? " checked" : ""}><span>${texte}</span></label>`;

const etat = { page: "titre", bataille: "cannes", cote: 0, rayon: "troupes", nation: "grec", theme: null, hasard: 1 + Math.floor(Math.random() * 99999) };
let signaler = () => {}, changement = () => {};

/** `sons.jouer` pour les clics ; `quand` est appelé à chaque changement de page ou de choix. */
export function brancherMenu({ jouer, quand = () => {} }) {
  signaler = jouer; changement = quand;
  document.querySelectorAll(".retour").forEach((b) => { b.innerHTML = svgIcone("retour"); });
  for (const q of ["io", "ia"]) document.querySelector(`.ecu.${q}`).innerHTML = svgPortrait(q);
  const cles = Object.keys(NATIONS);
  $("mon-armee").innerHTML = cles.map((n, i) => bouton("mienne", n, NATIONS[n].nom, i === 0)).join("");
  $("leur-armee").innerHTML = cles.map((n, i) => bouton("leur", n, NATIONS[n].nom, i === 2)).join("");
  document.querySelectorAll("[data-niveau]").forEach((d) => { d.innerHTML = NIVEAUX.slice(0, 4).map((n, i) => bouton(`niveau-${d.dataset.niveau}`, i, n.nom, i === 1)).join(""); });
  document.querySelectorAll("[data-materiel]").forEach((d) => { d.innerHTML = MATERIELS.map((n, i) => bouton(`materiel-${d.dataset.materiel}`, i, n.nom, i === 1)).join(""); });
  $("forces").innerHTML = Object.entries(FORCES).map(([k, f]) => bouton("force", k, f.nom, k === "rivale")).join("");
  $("grades").innerHTML = GRADES.map((g) => bouton("grade", g.cle, "", g.cle === 3)).join("");
  $("terrains").innerHTML = LIBRES.map((c, i) => `<label><input type="radio" name="carte" value="${c}"${i ? "" : " checked"}><img src="${apercu(c)}" alt="" width="400" height="250" loading="lazy"><span>${CARTES[c].nom}</span></label>`).join("")
    + `<label class="hasard"><input type="radio" name="carte" value="hasard"><i>?</i><span>Terre inconnue</span></label>`;
  $("liste-batailles").innerHTML = Object.values(BATAILLES).sort((a, b) => a.an - b.an).map((b) => `<button type="button" data-bataille="${b.cle}"><i>${-b.an}</i><b>${b.nom}</b><span>${b.accroche}</span></button>`).join("");
  $("choix").addEventListener("change", (e) => {
    if (e.target.name === "carte" && e.target.value === "hasard") etat.hasard = 1 + Math.floor(Math.random() * 99999);
    if (e.target.name) signaler("choisir");
    montrer();
  });
  $("choix").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-aller], button[data-bataille], button[data-cote], button[data-rayon], button[data-nation], button[data-theme]");
    if (!b) return;
    signaler("choisir");
    const { aller, bataille, cote, rayon, nation, theme } = b.dataset;
    if (aller) etat.page = aller;
    if (bataille) { etat.bataille = bataille; etat.cote = 0; }
    if (cote) etat.cote = Number(cote);
    if (rayon) etat.rayon = rayon;
    if (nation) etat.nation = nation;
    if (theme !== undefined) etat.theme = theme || null;
    montrer();
    if (aller) $("accueil").scrollTop = 0;
  });
  remplirReglages();
  montrer();
}

export const pageDuMenu = () => etat.page;
export function ouvrirPage(page, plus = {}) { Object.assign(etat, { page }, plus); montrer(); }

/** Ce que le joueur a choisi, prêt pour la partie. */
export function choixDuJoueur() {
  const f = new FormData($("choix"));
  const commun = { joueur: f.get("joueur"), grade: Number(f.get("grade")), difficulte: f.get("difficulte"), force: f.get("force") };
  if (etat.page === "histoire") return { ...commun, bataille: etat.bataille, cote: etat.cote };
  return { ...commun, carte: f.get("carte") === "hasard" ? carteAuHasard(etat.hasard) : CARTES[f.get("carte")], mienne: f.get("mienne"), leur: f.get("leur"),
    qualite: Object.fromEntries([["io", "mienne"], ["ia", "leur"]].map(([c, q]) => [c, profil(f.get(q), { experience: Number(f.get(`niveau-${q}`)) - 1, materiel: Number(f.get(`materiel-${q}`)) - 1 })])) };
}

function montrer() {
  const f = new FormData($("choix"));
  document.querySelectorAll(".page").forEach((p) => { p.hidden = p.dataset.page !== etat.page; });
  $("accueil").dataset.page = etat.page;
  $("depart").hidden = etat.page !== "histoire" && etat.page !== "duel";
  const nation = etat.page === "histoire" ? BATAILLES[etat.bataille].camps[etat.cote].nation : f.get("mienne"), g = GRADES[Number(f.get("grade")) - 1];
  document.querySelectorAll("#grades span").forEach((s, i) => { s.textContent = GRADES[i].noms[nation]; });
  $("sens-grade").textContent = `${majuscule(g.sens[nation])}. Tu peux changer tes ordres toutes les ${g.duree / 60} minutes de bataille.`;
  $("devise").textContent = `${majuscule(NATIONS[nation].epoque)} ${NATIONS[nation].devise}`;
  $("sens-force").textContent = FORCES[f.get("force")].texte;
  const c = f.get("carte") === "hasard" ? { texte: "Une terre tirée au sort, différente à chaque fois. Les deux moitiés se valent." } : CARTES[f.get("carte")];
  $("sens-terrain").textContent = c.texte;
  if (etat.page === "histoire") montrerBataille();
  if (etat.page === "bibliotheque") montrerRayon();
  changement(etat);
}

function montrerBataille() {
  const b = BATAILLES[etat.bataille], p = $("bataille");
  document.querySelectorAll("#liste-batailles button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.bataille === b.cle)));
  const img = p.querySelector("img");
  if (!img.src.endsWith(apercu(b.carte))) img.src = apercu(b.carte);
  p.querySelector("h3").textContent = b.nom;
  p.querySelector(".quand").textContent = `${majuscule(b.date)}, ${b.lieu}`;
  p.querySelector(".contexte").textContent = b.contexte;
  $("cotes").innerHTML = b.camps.map((c, i) => `<button type="button" data-cote="${i}" aria-pressed="${i === etat.cote}"><b>${c.nom}</b><i>${c.chef}</i><em>${hommes(effectifReel(c))} hommes</em><span>${c.defi}</span></button>`).join("");
  p.querySelector(".doute").innerHTML = `<b>Source</b> ${b.source}. <b>Prudence</b> ${b.doute}`;
}

// ---------- La bibliothèque ----------
const RAYONS = { troupes: "Les troupes", anecdotes: "Les anciens racontent" };

function montrerRayon() {
  $("rayons").innerHTML = Object.entries(RAYONS).map(([k, n]) => `<button type="button" data-rayon="${k}" aria-pressed="${k === etat.rayon}">${n}</button>`).join("");
  if (etat.rayon === "troupes") montrerTroupes(); else montrerAnecdotes();
}

const barre = (nom, v) => `<div><dt>${nom}</dt><dd style="--v:${Math.round(Math.max(0.04, Math.min(1, v)) * 100)}%"></dd></div>`;
function montrerTroupes() {
  const n = NATIONS[etat.nation];
  $("rayon").innerHTML = `<nav class="onglets">${Object.entries(NATIONS).map(([k, x]) => `<button type="button" data-nation="${k}" aria-pressed="${k === etat.nation}">${x.nom}</button>`).join("")}</nav>
    <p class="devise">${majuscule(n.epoque)} ${n.devise}</p>
    <div class="fiches">${Object.entries(n.modeles).map(([cle, m]) => {
    const f = fiche({ modele: cle });
    return `<article><canvas width="520" height="220" data-modele="${cle}"></canvas><h3><i>${svgEmbleme(cle)}</i>${m.nom}</h3><p>${m.quoi}</p>
      <dl>${barre("Corps à corps", f.corps / 1.2)}${barre("Protection", f.protection / 1.2)}${barre("Courage", (1.6 - f.trempe) / 1.05)}${barre("Vitesse", f.course / 7.2)}${barre("Souffle", 0.0012 / f.essoufflement)}</dl>
      <p class="tir">${f.tir ? `${f.tir.coups} volée${f.tir.coups > 1 ? "s" : ""} de ${MUNITIONS[f.tir.arme]}, jusqu'à ${f.tir.portee} m.` : "Ne lance rien."}</p></article>`;
  }).join("")}</div>`;
  for (const t of $("rayon").querySelectorAll("canvas")) {
    // De vraies figurines du jeu, vues de tout près.
    const m = NATIONS[etat.nation].modeles[t.dataset.modele], u = creerUnite(`fiche-${t.dataset.modele}`, "io", t.dataset.modele, 0, 0, -Math.PI / 2 + 0.12, null, { hommes: m.type === "cavalerie" ? 100 : m.type === "legere" ? 150 : 270 });
    Object.assign(u, { cohesion: 1, vitesse: 0 });
    const zoom = Math.min(16, 470 / u.front, 190 / (u.profondeur + 4));
    dessinerHommes(t.getContext("2d"), { zoom, angle: 0, versEcran: () => [255, 118] }, u, 2, CAMPS.io, 1, true);
  }
}

function montrerAnecdotes() {
  const liste = etat.theme ? ANECDOTES.filter((a) => a.theme === etat.theme) : ANECDOTES;
  $("rayon").innerHTML = `<nav class="onglets"><button type="button" data-theme="" aria-pressed="${!etat.theme}">Tout (${ANECDOTES.length})</button>${Object.entries(THEMES).map(([k, x]) => `<button type="button" data-theme="${k}" aria-pressed="${k === etat.theme}">${x}</button>`).join("")}</nav>
    <div class="recits">${liste.map((a) => `<article><h3>${a.titre}</h3><p>${a.texte}</p><p class="source">${a.source}</p></article>`).join("")}</div>`;
}

// ---------- Les réglages ----------
const CURSEURS = [["volumeMusique", "Musique", "Plus basse pendant les combats."], ["volume", "Bataille", "Le bruit du combat."], ["volumeAlertes", "Alertes", "Les coups de tambour qui préviennent."]];
const BASCULES = [["enseignes", "Enseignes", { pleines: "Entières", discretes: "Petites", cachees: "Cachées" }], ["musique", "Musique", { true: "Oui", false: "Non" }], ["jumeaux", "Paroles des jumeaux", { true: "Oui", false: "Non" }], ["mains", "Mains sur la carte", { true: "Oui", false: "Non" }]];

function remplirReglages() {
  $("reglages").innerHTML = CURSEURS.map(([k, n, t]) => `<label class="curseur"><b>${n}</b><span>${t}</span><input type="range" min="0" max="1" step="0.05" data-reglage="${k}" value="${reglages[k]}"></label>`).join("")
    + BASCULES.map(([k, n, choix]) => `<fieldset class="rangee"><legend>${n}</legend><div>${Object.entries(choix).map(([v, t]) => bouton(`reglage-${k}`, v, t, String(reglages[k]) === v)).join("")}</div></fieldset>`).join("");
  $("reglages").addEventListener("input", (e) => {
    if (e.target.dataset.reglage) regler({ [e.target.dataset.reglage]: Number(e.target.value) });
    else if (e.target.name?.startsWith("reglage-")) { const v = e.target.value; regler({ [e.target.name.slice(8)]: v === "true" ? true : v === "false" ? false : v }); }
    changement(etat);
  });
  $("reglages").addEventListener("change", (e) => { if (e.target.dataset.reglage === "volumeAlertes") signaler("alerte-mal", { force: reglages.volumeAlertes }); });
}
