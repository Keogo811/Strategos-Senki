// Le menu : choisir une bataille, une carte, une armée, ou lire. Il ne connaît pas la partie :
// il rend des choix, et c'est tout.
import { armeeDe, NATIONS } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { carteAuHasard, CARTES, LIBRES } from "../cartes/index.js";
import { GENERAUX, generalNomme } from "../generaux/index.js";
import { FORCES } from "../ia/regles.js";
import { METEOS } from "../moteur/meteo.js";
import { armeesBataille, effectifReel, profil } from "../moteur/armees.js";
import { GRADES } from "../moteur/grades.js";
import { creerUnite, fiche } from "../moteur/unites.js";
import { MUNITIONS } from "../moteur/combat.js";
import { MATERIELS, NIVEAUX } from "../moteur/qualite.js";
import { ANECDOTES, THEMES } from "./anecdotes.js";
import { CAMPS, choisirPalettes } from "./dessin-unites.js";
import { svgEmbleme } from "./emblemes.js";
import { dessinerHommes } from "./figurines.js";
import { svgFrise } from "./frise.js";
import { REGLES_DU_JEU } from "./manuel.js";
import { Decor, decorDe } from "./decors.js";
import { dessinerIcone, svgIcone } from "./icones.js";
import { origineVisage, svgPortrait } from "./visages.js";
import { montrerEcole } from "./ecole-jumeaux.js";
import { CAMPAGNES } from "../campagnes/index.js";
import { derniereCampagne, resumeSauvegarde, sauvegarde } from "./campagne.js";
import { regler, reglages } from "./reglages.js";
import { hommes } from "./textes.js";
import { lienArc, LIVRES, SITE, versLeLivre } from "./livres.js";

const $ = (id) => document.getElementById(id);
const majuscule = (t) => t[0].toUpperCase() + t.slice(1);
const apercu = (cle) => `cartes/apercus/${cle}.webp`;
const bouton = (nom, valeur, texte, coche) => `<label><input type="radio" name="${nom}" value="${valeur}"${coche ? " checked" : ""}><span>${texte}</span></label>`;

/** Le temps de bâtir avant une bataille libre, en heures de travail pour mille hommes. */
const CHANTIERS = { 0: ["Rien", "Les armées se rencontrent en marche."], 12: ["Un soir", "Douze heures de travail pour mille hommes : quelques pièges, ou un bout de palissade."], 36: ["Deux jours", "Trente-six heures de travail : de quoi changer la forme du champ de bataille. En face aussi, on bâtit."] };
const CIELS = { hasard: { nom: "Au hasard", texte: "Le ciel décidera." }, ...METEOS };
const unCiel = () => { const l = ["clair", "clair", "clair", ...Object.keys(METEOS)]; return l[Math.floor(Math.random() * l.length)]; };

const VUES = { facile: "Tu vois toute la carte.", normal: "Tu vois ce que voient tes troupes.", realiste: "Tu vois autour de ton général ; le reste, un cavalier te le raconte." };

const ENTREES = {
  ecole: { nom: "Première bataille", texte: "Apprends en jouant, en cinq minutes.", icone: "general" },
  campagnes: { nom: "Campagnes", texte: "Hannibal, César, Alexandre. Une armée, une route.", icone: "camp" },
  histoire: { nom: "Batailles historiques", texte: "Marathon, Cannes, Alésia… et celles du livre.", icone: "laurier" },
  duel: { nom: "Duel libre", texte: "Une carte, deux armées, ton plan.", icone: "choc" },
  jumeaux: { nom: "L'école des jumeaux", texte: "Io et Ia apprennent à se battre. Regarde.", icone: "masques" },
  bibliotheque: { nom: "Bibliothèque", texte: "Les règles, les troupes, les récits.", icone: "consignes" },
};

const etat = { page: "titre", bataille: "cannes", cote: 0, rayon: "regles", nation: "grec", theme: null, hasard: 1 + Math.floor(Math.random() * 99999), troupes: { mienne: null, leur: null }, armees: { mienne: null, leur: null }, chefs: { mienne: null, leur: null }, general: "alexandre" };
/** L'armée choisie d'un côté : « grec/sparte ». */
const cleArmee = (q, nation) => `${nation}/${etat.armees[q] ?? Object.keys(NATIONS[nation].armees)[0]}`;
let signaler = () => {}, changement = () => {};

/** `sons.jouer` pour les clics ; `quand` est appelé à chaque changement de page ou de choix. */
export function brancherMenu({ jouer, quand = () => {} }) {
  signaler = jouer; changement = quand;
  document.querySelectorAll(".retour").forEach((b) => { b.innerHTML = svgIcone("retour"); });
  for (const q of ["io", "ia"]) document.querySelector(`.jumeau.${q} .portrait`).innerHTML = svgPortrait(q, { rond: false });
  $("frise").innerHTML = svgFrise({ ...CAMPS.io }, { ...CAMPS.ia }, 4);
  $("autres").innerHTML = `<button type="button" data-aller="reglages"><i>${svgIcone("reglages")}</i>Réglages</button><button type="button" id="origine"><i>${svgIcone("masques")}</i>Les jumeaux</button>${versLeLivre(SITE, `<i>${svgIcone("consignes")}</i>Les livres`)}`;
  const cles = Object.keys(NATIONS);
  for (const [q, depart] of [["mienne", 0], ["leur", 2]]) document.querySelector(`[data-armee="${q}"]`).insertAdjacentHTML("beforeend", `<div class="rangee nations"><div>${cles.map((n, i) => bouton(q, n, NATIONS[n].nom, i === depart)).join("")}</div></div>
    <div class="rangee variantes"><div></div></div><p class="sens-armee"></p>
    <div class="chefs"></div><p class="sens-chef"></p>
    <div class="reglage"><span>Toute l'armée</span>${Object.entries(TREMPES).map(([k, t]) => `<button type="button" data-trempe="${k}" title="${t.texte}">${t.nom}</button>`).join("")}</div>
    <div class="entete"><span class="lu"></span><b>Expérience</b><b>Matériel</b></div><ol class="troupes"></ol>`);
  $("forces").innerHTML = Object.entries(FORCES).map(([k, f]) => bouton("force", k, f.nom, k === "rivale")).join("");
  $("grades").innerHTML = GRADES.map((g) => bouton("grade", g.cle, "", g.cle === 3)).join("");
  $("terrains").innerHTML = LIBRES.map((c, i) => `<label><input type="radio" name="carte" value="${c}"${i ? "" : " checked"}><img src="${apercu(c)}" alt="" width="400" height="250" loading="lazy"><span>${CARTES[c].nom}</span></label>`).join("")
    + `<label class="hasard"><input type="radio" name="carte" value="hasard"><i>?</i><span>Terre inconnue</span></label>`;
  $("ciels").innerHTML = Object.entries(CIELS).map(([k, m]) => bouton("meteo", k, m.nom, k === "clair")).join("");
  $("chantiers").innerHTML = Object.entries(CHANTIERS).map(([k, [n]]) => bouton("travail", k, n, k === "0")).join("");
  $("liste-batailles").innerHTML = Object.values(BATAILLES).sort((a, b) => a.an - b.an).map((b) => `<button type="button" data-bataille="${b.cle}"><i>${b.an > 0 ? `an ${b.an}` : Math.floor(-b.an)}</i><b>${b.nom}${b.uchronie ? "<small>Uchronie</small>" : ""}</b><span>${b.accroche}</span></button>`).join("");
  // Un clic sur un cran règle une seule troupe. Le nom du niveau s'écrit au passage de la souris.
  document.querySelectorAll(".armee").forEach((a) => {
    const q = a.dataset.armee, lire = (t) => { a.querySelector(".lu").textContent = t; };
    a.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      signaler("choisir");
      const nation = cleArmee(q, new FormData($("choix")).get(q)), l = etat.troupes[q];
      if (b.dataset.chef !== undefined) {
        const g = GENERAUX[(etat.chefs[q] = b.dataset.chef || null)];
        // Il vient avec son armée. On peut ensuite lui en donner une autre.
        if (g) { const [n, v] = g.armee.split("/"); $("choix").querySelector(`[name="${q}"][value="${n}"]`).checked = true; etat.armees[q] = v; etat.troupes[q] = null; }
      }
      else if (b.dataset.trempe) etat.troupes[q] = TREMPES[b.dataset.trempe].faire(nation);
      else { const { code, quoi, rang } = b.closest("[data-code]") ? { code: b.closest("[data-code]").dataset.code, ...b.dataset } : {}; if (!code) return; l[code] = { ...l[code], [quoi]: Number(rang) }; }
      montrer();
      if (b.title) lire(b.title);
    });
    a.addEventListener("pointerover", (e) => { const b = e.target.closest("button[title]"); lire(b ? b.title : ""); });
  });
  $("choix").addEventListener("change", (e) => {
    if (e.target.name === "mienne" || e.target.name === "leur") etat.troupes[e.target.name] = etat.armees[e.target.name] = null;
    const variante = e.target.name?.match(/^variante-(.+)$/)?.[1];
    if (e.target.name === "vision-campagne") regler({ visionCampagne: e.target.value });
    if (e.target.name === "force-campagne") regler({ forceCampagne: e.target.value });
    if (variante) { etat.armees[variante] = e.target.value; etat.troupes[variante] = null; }
    if (e.target.name === "carte" && e.target.value === "hasard") etat.hasard = 1 + Math.floor(Math.random() * 99999);
    if (e.target.name) signaler("choisir");
    montrer();
  });
  $("choix").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-aller], button[data-bataille], button[data-cote], button[data-rayon], button[data-nation], button[data-theme], button[data-general]");
    if (!b) return;
    signaler("choisir");
    const { aller, bataille, cote, rayon, nation, theme, general } = b.dataset;
    if (general) etat.general = general;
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
  const commun = { joueur: f.get("joueur"), grade: Number(f.get("grade")), difficulte: f.get("difficulte"), force: f.get("force"), place: f.get("place") };
  if (etat.page === "titre") return { ...commun, bataille: "ecole", cote: 0, grade: 3, difficulte: "facile", force: "apprentie" };
  if (etat.page === "histoire") return { ...commun, bataille: etat.bataille, cote: etat.cote };
  return { ...commun, carte: f.get("carte") === "hasard" ? carteAuHasard(etat.hasard) : CARTES[f.get("carte")], mienne: f.get("mienne"), leur: f.get("leur"), armees: { io: cleArmee("mienne", f.get("mienne")), ia: cleArmee("leur", f.get("leur")) },
    generaux: { io: etat.chefs.mienne, ia: etat.chefs.leur }, qualite: { io: etat.troupes.mienne, ia: etat.troupes.leur }, meteo: f.get("meteo") === "hasard" ? unCiel() : f.get("meteo"), travail: Number(f.get("travail")) };
}

function montrer() {
  const f = new FormData($("choix"));
  document.querySelectorAll(".page").forEach((p) => { p.hidden = p.dataset.page !== etat.page; });
  $("accueil").dataset.page = etat.page;
  $("depart").hidden = etat.page !== "histoire" && etat.page !== "duel";
  const nation = etat.page === "histoire" ? BATAILLES[etat.bataille].camps[etat.cote].nation : f.get("mienne"), g = GRADES[Number(f.get("grade")) - 1];
  document.querySelectorAll("#grades span").forEach((s, i) => { s.textContent = GRADES[i].noms[nation]; });
  $("sens-grade").textContent = `${majuscule(g.sens[nation])}. Tu peux changer tes ordres toutes les ${g.duree / 60} minutes de bataille.`;
  $("sens-force").textContent = `${VUES[f.get("difficulte")]} ${f.get("place") === "observateur" ? "Tu regardes : les deux camps ont le même cerveau." : FORCES[f.get("force")].texte}`;
  const c = f.get("carte") === "hasard" ? { texte: "Une terre tirée au sort, différente à chaque fois. Les deux moitiés se valent." } : CARTES[f.get("carte")];
  $("sens-terrain").textContent = c.texte;
  $("sens-ciel").textContent = `${CIELS[f.get("meteo")].texte} ${CHANTIERS[f.get("travail")][1]}`;
  choisirPalettes(f.get("joueur"));
  if (etat.page === "titre") montrerTitre(f.get("joueur"));
  if (etat.page === "duel") for (const q of ["mienne", "leur"]) montrerArmee(q, f.get(q));
  if (etat.page === "histoire") montrerBataille();
  if (etat.page === "bibliotheque") montrerRayon();
  if (etat.page === "jumeaux") montrerEcole();
  if (etat.page === "campagnes") montrerCampagnes();
  // Tant que la bataille du menu n'est pas prête, on regarde un paysage plutôt qu'une carte vide.
  if (etat.page === "titre" && document.body.classList.contains("peint")) fond?.arreter();
  else if (etat.page === "titre") (fond ??= new Decor($("fond-menu"))).montrer("phalange");
  else (fond ??= new Decor($("fond-menu"))).montrer(etat.page === "histoire" ? decorDe({ bataille: etat.bataille }) : etat.page === "duel" ? decorDe({ nation: f.get("mienne"), meteo: f.get("meteo") }) : etat.page === "bibliotheque" ? "ville" : etat.page === "campagnes" ? "marche" : etat.page === "jumeaux" ? "exil" : "camp");
  changement(etat);
}
let fond = null;
/** Quand la bataille commence, le décor du menu s'arrête : il ne coûte rien à la partie. */
export const eteindreMenu = () => fond?.arreter();

/** Le premier écran : ce qu'on n'a jamais fait passe devant. */
function montrerTitre(joueur) {
  const ordre = reglages.ecole ? ["campagnes", "histoire", "duel", "jumeaux", "bibliotheque", "ecole"] : ["ecole", "campagnes", "histoire", "duel", "jumeaux", "bibliotheque"];
  // Une campagne laissée en plan passe avant tout : c'est elle qu'on revient chercher.
  const reprise = derniereCampagne(), ligne = reprise && resumeSauvegarde(reprise), cle = `${ordre.join()}|${ligne}`;
  if ($("entrees").dataset.cle !== cle) {
    $("entrees").dataset.cle = cle;
    $("entrees").innerHTML = (reprise ? `<button type="button" class="premiere reprise" data-campagne="${reprise}" style="--i:0"><i>${svgPortrait(CAMPAGNES[reprise].portrait)}</i><b>Reprendre : ${CAMPAGNES[reprise].nom}</b><span>${ligne}</span></button>` : "") + ordre.map((k, i) => { const e = ENTREES[k]; return `<button type="${k === "ecole" ? "submit" : "button"}" ${k === "ecole" ? "" : `data-aller="${k}"`} style="--i:${i}"${k === "ecole" && !reglages.ecole ? ' class="premiere"' : ""}><i>${svgIcone(e.icone)}</i><b>${e.nom}</b><span>${e.texte}</span></button>`; }).join("");
  }
  for (const q of ["io", "ia"]) document.querySelector(`.jumeau.${q} i`).textContent = q === joueur.toLowerCase() ? "C'est toi" : "Prendre sa place";
}

// ---------- Le duel : une armée, troupe par troupe ----------
const auHasard = (n) => Object.fromEntries(Object.entries(profil(n)).map(([k, t]) => { const d = () => Math.floor(Math.random() * 3) - 1; return [k, { niveau: Math.max(0, Math.min(NIVEAUX.length - 1, t.niveau + d())), materiel: Math.max(0, Math.min(MATERIELS.length - 1, t.materiel + d())) }]; }));
const TREMPES = {
  histoire: { nom: "D'époque", texte: "Comme dans une vraie armée : des jeunes à côté de vieux soldats", faire: (n) => profil(n) },
  jeune: { nom: "Jeune", texte: "La même armée, un cran plus bas partout", faire: (n) => profil(n, { experience: -1, materiel: -1 }) },
  aguerrie: { nom: "Aguerrie", texte: "La même armée, un cran plus haut partout", faire: (n) => profil(n, { experience: 1, materiel: 1 }) },
  hasard: { nom: "Au hasard", texte: "Chaque troupe tire son sort", faire: auHasard },
};
const crans = (quoi, table, v) => `<span class="crans ${quoi}">${table.map((t, i) => `<button type="button" data-quoi="${quoi}" data-rang="${i}" title="${quoi === "niveau" ? "Expérience" : "Matériel"} : ${t.nom.toLowerCase()}"${i <= v ? ' class="plein"' : ""} aria-pressed="${i === v}"></button>`).join("")}</span>`;

function montrerArmee(q, nation) {
  const cle = cleArmee(q, nation), choisie = armeeDe(cle);
  etat.troupes[q] ??= profil(cle);
  const a = document.querySelector(`[data-armee="${q}"]`), c = CAMPS[q === "mienne" ? "io" : "ia"];
  for (const [k, v] of [["--plaque", c.plaque], ["--sombre", c.cimier], ["--bord", c.casque]]) a.style.setProperty(k, v);
  const v = a.querySelector(".variantes div");
  if (v.dataset.cle !== cle) { v.dataset.cle = cle; v.innerHTML = Object.entries(NATIONS[nation].armees).map(([k, x]) => bouton(`variante-${q}`, k, x.nom, cle.endsWith(`/${k}`))).join(""); }
  a.querySelector(".sens-armee").textContent = choisie.quoi;
  const jumeau = (q === "mienne") === (new FormData($("choix")).get("joueur") === "Io") ? "io" : "ia", chef = etat.chefs[q], g = GENERAUX[chef], boite = a.querySelector(".chefs");
  if (boite.dataset.jumeau !== jumeau) { boite.dataset.jumeau = jumeau; boite.innerHTML = [["", jumeau === "io" ? "Io" : "Ia"], ...Object.values(GENERAUX).map((x) => [x.cle, x.nom])].map(([k, n]) => `<button type="button" data-chef="${k}" title="${n}">${svgPortrait(k || jumeau)}</button>`).join(""); }
  for (const b of boite.children) b.setAttribute("aria-pressed", String((b.dataset.chef || null) === chef));
  a.querySelector(".sens-chef").innerHTML = g ? `<b>${g.nom}.</b> ${q === "mienne" ? `${g.maniere} Il peut te proposer un plan à chaque tour.` : `${g.maniere} <i>${g.faille}</i>`}` : `<b>${jumeau === "io" ? "Io" : "Ia"}.</b> ${q === "mienne" ? "Tu commandes sans conseiller." : "Un plan différent à chaque fois."}`;
  a.querySelector(".troupes").innerHTML = choisie.bataille.map((t) => { const { niveau, materiel } = etat.troupes[q][t.code]; return `<li data-code="${t.code}"><i>${svgEmbleme(t.modele)}</i><b>${t.nom}</b>${crans("niveau", NIVEAUX, niveau)}${crans("materiel", MATERIELS, materiel)}</li>`; }).join("");
}

// ---------- Les campagnes ----------
/** Trois affiches : un visage, une carte, et de quoi reprendre là où on s'était arrêté. */
function montrerCampagnes() {
  $("campagnes").innerHTML = Object.values(CAMPAGNES).map((c) => { const s = sauvegarde(c.cle), ou = resumeSauvegarde(c.cle), finie = Boolean(s?.fin); return `<article class="affiche"><div class="vignette" style="background-image:url(campagnes/cartes/${c.carte}.webp)"><span>${svgPortrait(c.portrait, { rond: false })}</span></div>
    <h3>${c.nom}</h3><p class="quand">${c.general}, ${c.dates}</p><p>${c.accroche}</p>${ou ? `<p class="repris">${ou}</p>` : ""}
    <p class="gestes">${s && !finie ? `<button type="button" class="majeur" data-campagne="${c.cle}">Reprendre</button><button type="button" data-campagne="${c.cle}" data-neuve>Recommencer</button>` : `<button type="button" class="majeur" data-campagne="${c.cle}" data-neuve>${finie ? "Rejouer" : "Commencer"}</button>`}</p></article>`; }).join("")
    + `<fieldset class="rangee"><legend>Dans les batailles, tu vois</legend><div>${bouton("vision-campagne", "facile", "Tout", reglages.visionCampagne === "facile")}${bouton("vision-campagne", "normal", "Tes troupes", reglages.visionCampagne === "normal")}${bouton("vision-campagne", "realiste", "Réaliste", reglages.visionCampagne === "realiste")}</div></fieldset>
    <fieldset class="rangee"><legend>En face</legend><div>${Object.entries(FORCES).map(([k, x]) => bouton("force-campagne", k, x.nom, reglages.forceCampagne === k)).join("")}</div></fieldset><p class="note">Ces réglages valent pour une nouvelle campagne.</p>`;
}

// ---------- Les batailles historiques ----------
let mouvement = 0;
/** Les deux armées glissent à leur place sur la carte : on voit la bataille avant de la choisir. */
function animerPlan(b, cote) {
  const toile = $("bataille").querySelector("canvas"), ctx = toile.getContext("2d"), { unites } = armeesBataille(b, cote), k = toile.width / 1600, depart = performance.now(), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  cancelAnimationFrame(mouvement);
  const peindre = (t) => {
    const f = calme ? 1 : Math.min(1, (t - depart) / 900), g = 1 - (1 - f) ** 3;
    ctx.clearRect(0, 0, toile.width, toile.height);
    for (const u of unites) {
      const c = CAMPS[u.camp], recul = (1 - g) * 260;
      ctx.save();
      ctx.translate((u.x - Math.cos(u.cap) * recul) * k, (u.y - Math.sin(u.cap) * recul) * k); ctx.rotate(u.cap); ctx.globalAlpha = g;
      const p = Math.max(u.profondeur, 12) * k, l = u.front * k;
      ctx.lineJoin = "round"; ctx.strokeStyle = "#17100d"; ctx.lineWidth = 7; ctx.strokeRect(-p / 2, -l / 2, p, l);
      ctx.fillStyle = c.plaque; ctx.strokeStyle = c.casque; ctx.lineWidth = 2; ctx.fillRect(-p / 2, -l / 2, p, l); ctx.strokeRect(-p / 2, -l / 2, p, l);
      ctx.restore();
      if (u.general) { ctx.globalAlpha = g; dessinerIcone(ctx, "general", u.x * k, u.y * k, 40, "#17100d"); dessinerIcone(ctx, "general", u.x * k, u.y * k, 28, "#ffc81f"); ctx.globalAlpha = 1; }
    }
    if (f < 1) mouvement = requestAnimationFrame(peindre);
  };
  mouvement = requestAnimationFrame(peindre);
}

/** Le visage de celui qui commande : un général du jeu, ou les jumeaux quand la bataille vient de leurs livres. */
function visageDuChef(chef) {
  const g = generalNomme(chef), q = g ? [g] : /^Io et Ia/.test(chef) ? ["io", "ia"] : /^I[oa]\b/.test(chef) ? [chef.slice(0, 2).toLowerCase()] : [];
  return q.map((x) => `<span class="medaille">${svgPortrait(x)}</span>`).join("");
}

function montrerBataille() {
  const b = BATAILLES[etat.bataille], p = $("bataille");
  document.querySelectorAll("#liste-batailles button").forEach((x) => {
    x.setAttribute("aria-pressed", String(x.dataset.bataille === b.cle));
    const n = String(reglages.lauriers[x.dataset.bataille]?.length ?? 0);
    if (x.dataset.lauriers !== n) { x.dataset.lauriers = n; x.querySelector("em")?.remove(); if (n > 0) x.insertAdjacentHTML("beforeend", `<em title="${n > 1 ? "Gagnée des deux côtés" : "Gagnée d'un côté"}">${`<i>${svgIcone("laurier")}</i>`.repeat(n)}</em>`); }
  });
  const vue = `${b.cle}|${etat.cote}|${CAMPS.io.plaque}`;
  if (p.dataset.vue !== vue) { p.dataset.vue = vue; animerPlan(b, etat.cote); }
  const img = p.querySelector("img");
  if (!img.src.endsWith(apercu(b.carte))) img.src = apercu(b.carte);
  p.querySelector("h3").textContent = b.nom;
  p.querySelector(".quand").textContent = `${majuscule(b.date)}, ${b.lieu}`;
  p.querySelector(".contexte").textContent = b.contexte;
  $("cotes").innerHTML = b.camps.map((c, i) => `<button type="button" data-cote="${i}" aria-pressed="${i === etat.cote}">${visageDuChef(c.chef)}<b>${c.nom}${reglages.lauriers[b.cle]?.includes(i) ? `<em class="laurier" title="Tu as déjà gagné de ce côté">${svgIcone("laurier")}</em>` : ""}</b><i>${c.chef}</i><em>${hommes(effectifReel(c))} ${b.uchronie ? "combattants" : "hommes"}</em><span>${c.defi}</span></button>`).join("");
  p.querySelector(".doute").innerHTML = b.uchronie ? `<b>Uchronie</b> d'après ${versLeLivre(b.uchronie.lien, b.uchronie.livre)}, de Keogo (${b.uchronie.ou[0].toLowerCase()}${b.uchronie.ou.slice(1)}). ${b.doute}` : `<b>Source</b> ${b.source}. <b>Prudence</b> ${b.doute}`;
}

// ---------- La bibliothèque ----------
const RAYONS = { regles: "Comment on gagne", jumeaux: "Io et Ia", generaux: "Les généraux", troupes: "Les troupes", anecdotes: "Les anciens racontent" };

function montrerRayon() {
  $("rayons").innerHTML = Object.entries(RAYONS).map(([k, n]) => `<button type="button" data-rayon="${k}" aria-pressed="${k === etat.rayon}">${n}</button>`).join("");
  if (etat.rayon === "regles") $("rayon").innerHTML = REGLES_DU_JEU();
  else if (etat.rayon === "jumeaux") montrerLivres();
  else if (etat.rayon === "generaux") montrerGeneraux();
  else if (etat.rayon === "troupes") montrerTroupes(); else montrerAnecdotes();
}

/** Qui sont-ils ? Le jeu en dit peu : le reste est dans les livres de Keogo. */
function montrerLivres() {
  $("rayon").innerHTML = `<article class="livres"><div class="duo">${svgPortrait("io", { rond: false })}${svgPortrait("ia", { rond: false })}</div><div>
    <h3>Io et Ia</h3><p>Deux jumeaux, arrachés à l'esclavage et offerts à Sparte. Ils y ont appris la guerre, puis ils ont vu monter Rome et Carthage, sans vieillir. Dans ce jeu, ils sont loin, à l'est, et ils se souviennent.</p>
    <p>Leur histoire est écrite par Keogo et se lit en ligne, gratuitement, dans <b>Krieg Senki</b>.</p>
    <ol>${LIVRES.map((l) => `<li><b>${l.numero}</b><div>${versLeLivre(lienArc(l.cle), l.titre)}<p>${l.texte}</p>${(l.batailles ?? []).map((k) => `<button type="button" data-aller="histoire" data-bataille="${k}">Jouer « ${BATAILLES[k].nom} »</button>`).join("")}</div></li>`).join("")}</ol>
    <p>${versLeLivre(SITE, "Tous les arcs, sur Krieg Senki", "tout")}</p></div></article>`;
}

/** La galerie : un visage, une façon de gagner, et ce qui l'a perdu. */
function montrerGeneraux() {
  const g = GENERAUX[etat.general], siennes = Object.values(BATAILLES).filter((b) => b.camps.some((c) => generalNomme(c.chef) === g.cle)).sort((a, b) => a.an - b.an);
  $("rayon").innerHTML = `<nav class="onglets chefs">${Object.values(GENERAUX).map((x) => `<button type="button" data-general="${x.cle}" aria-pressed="${x.cle === g.cle}" title="${x.nom}">${svgPortrait(x.cle)}</button>`).join("")}</nav>
    <article class="grand-general"><div class="buste">${svgPortrait(g.cle, { rond: false })}</div><div><h3>${g.nom}</h3><p class="devise">${g.titre}, ${g.dates}</p><p>${g.bio}</p>
    <blockquote>« ${g.paroles.debut[0]} »</blockquote>
    <dl><div><dt>Sa manière</dt><dd>${g.maniere}</dd></div><div><dt>Sa faille</dt><dd>${g.faille}</dd></div><div><dt>Ses plans</dt><dd>${g.plans.map((p) => majuscule(p.nom)).join(". ")}.</dd></div></dl>
    ${siennes.length ? `<p class="siennes">${siennes.map((b) => `<button type="button" data-aller="histoire" data-bataille="${b.cle}">${b.nom}</button>`).join("")}</p>` : ""}
    <p class="source">${g.source}. ${origineVisage(g.cle)}</p></div></article>`;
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
      <p class="tir">${f.tir ? `${f.tir.coups} volée${f.tir.coups > 1 ? "s" : ""} de ${MUNITIONS[f.tir.arme]}, jusqu'à ${f.tir.portee} m.` : "Ne lance rien."}${f.effroi ? " Affole les chevaux." : ""}${f.habitue.length ? " Ses chevaux connaissent les éléphants." : ""}</p></article>`;
  }).join("")}</div>`;
  for (const t of $("rayon").querySelectorAll("canvas")) {
    // De vraies figurines du jeu, vues de tout près.
    const m = NATIONS[etat.nation].modeles[t.dataset.modele], u = creerUnite(`fiche-${t.dataset.modele}`, "io", t.dataset.modele, 0, 0, -Math.PI / 2 + 0.12, null, { hommes: m.groupe > 1 ? 40 : m.type === "cavalerie" ? 100 : m.type === "legere" ? 150 : 270 });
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
