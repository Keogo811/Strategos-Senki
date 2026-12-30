// La campagne à l'écran : une grande carte, une armée, des gens qui parlent. Les règles sont dans
// campagnes/moteur.js ; ici on montre l'état, et on transmet les choix.
import { armeeDe } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { CADRES, CAMPAGNES, placer } from "../campagnes/index.js";
import * as M from "../campagnes/moteur.js";
import { MATERIELS, NIVEAUX, niveauDe } from "../moteur/qualite.js";
import { Decor } from "./decors.js";
import { svgEmbleme } from "./emblemes.js";
import { svgIcone } from "./icones.js";
import { reglages } from "./reglages.js";
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id), CLE = "strategos-campagnes";
const nombre = (n) => Math.round(n).toLocaleString("fr-FR"), virgule = (v) => v.toFixed(1).replace(".", ","), pluriel = (n, mot) => `${nombre(n)} ${mot}${n >= 2 ? "s" : ""}`;
const majuscule = (t) => (t ? t[0].toUpperCase() + t.slice(1) : "");

let branche = null;              // ce que la partie sait faire : livrer une bataille, revenir au menu, les sons
let c = null, e = null, decor = null, fil = null, numero = 0, tiroir = null, vue = { x: 0, y: 0, k: 0.6 }, marche = 0;
const attentes = new Map();

// ---------- Garder ----------
function lire() { try { return JSON.parse(localStorage.getItem(CLE) ?? "{}"); } catch { return {}; } }
function garder() { try { localStorage.setItem(CLE, JSON.stringify({ ...lire(), [c.cle]: e, derniere: c.cle })); } catch { /* sans stockage, la campagne s'arrête avec la page */ } }
export const sauvegarde = (cle) => { const s = lire()[cle]; return s?.version === 1 && CAMPAGNES[cle] ? s : null; };
/** La campagne laissée en plan, s'il y en a une. */
export const derniereCampagne = () => { const d = lire().derniere, s = d && sauvegarde(d); return s && !s.fin ? d : null; };
/** Une ligne pour le menu : où on en est resté. */
export function resumeSauvegarde(cle) {
  const s = sauvegarde(cle), k = CAMPAGNES[cle];
  return !s ? null : s.fin ? `Finie : ${k.fins[s.fin].titre}.` : `${M.dateDe(k, s.tour).texte}, ${s.route ? "en marche" : k.lieux[s.lieu].nom}. ${nombre(M.hommesDe(s))} hommes.`;
}

function demander(message) {
  fil ??= Object.assign(new Worker(new URL("./fil-campagne.js", import.meta.url), { type: "module" }), { onmessage: ({ data }) => { attentes.get(data.numero)?.(data); attentes.delete(data.numero); } });
  return new Promise((tenir) => { attentes.set(++numero, tenir); fil.postMessage({ numero, ...message }); });
}

// ---------- Entrer, sortir ----------
export function brancherCampagne(services) {
  branche = services;
  const boite = $("campagne");
  boite.addEventListener("click", surClic);
  boite.addEventListener("pointerover", (ev) => survoler(ev.target.closest("[data-vers]")?.dataset.vers ?? null));
  brancherCarte();
  // Au clavier : 1, 2, 3 pour choisir, Entrée pour continuer.
  addEventListener("keydown", (ev) => {
    if (!c || $("recit").hidden || ev.repeat || ev.target.closest?.("input, textarea")) return;
    const b = /^[1-9]$/.test(ev.key) ? $("recit").querySelectorAll(".choix button")[Number(ev.key) - 1] : ev.key === "Enter" && !ev.target.closest?.("button") ? $("recit").querySelector("[data-suite]") : null;
    if (b && !b.disabled) { ev.preventDefault(); b.click(); }
  });
}
export const campagneOuverte = () => Boolean(c);
export function ouvrirCampagne(cle, { neuve = false, difficulte = "normal", force = "rivale" } = {}) {
  c = CAMPAGNES[cle];
  e = (!neuve && sauvegarde(cle)) || M.commencer(c, { graine: (Math.random() * 4294967296) >>> 0, difficulte, force });
  tiroir = null; garder();
  $("campagne").hidden = false; document.body.classList.add("en-campagne");
  preparerCarte(); centrerSurArmee(true); montrer();
  branche.musique(c.nation);
  suite();
}
export function fermerCampagne() {
  clearTimeout(marche);
  if (c) garder();
  c = e = null; decor?.arreter();
  $("campagne").hidden = true; $("recit").hidden = true; document.body.classList.remove("en-campagne");
}

// ---------- La carte ----------
function preparerCarte() {
  const cadre = CADRES[c.carte], monde = $("monde"), p = (id) => placer(cadre, c.lieux[id].lon, c.lieux[id].lat);
  monde.style.width = `${cadre.l}px`; monde.style.height = `${cadre.h}px`;
  // Les routes ne sont pas droites : une légère courbe, toujours la même pour la même route.
  const traces = c.routes.map((r, i) => { const a = p(r.a), b = p(r.b), dx = b.x - a.x, dy = b.y - a.y, s = (i % 2 ? 1 : -1) * 0.09; return `<path data-route="${r.a}|${r.b}" d="M${a.x} ${a.y}Q${(a.x + b.x) / 2 - dy * s} ${(a.y + b.y) / 2 + dx * s} ${b.x} ${b.y}"/>`; }).join("");
  monde.innerHTML = `<img src="campagnes/cartes/${c.carte}.webp" alt="" width="${cadre.l}" height="${cadre.h}" draggable="false"><svg viewBox="0 0 ${cadre.l} ${cadre.h}" aria-hidden="true"><g class="ombre">${traces}</g><g class="routes">${traces}</g></svg>
    ${Object.entries(c.lieux).map(([id, l]) => { const q = p(id); return `<button type="button" class="lieu ${l.camp}${l.nomA ? ` ${l.nomA}` : ""}" data-lieu="${id}" style="left:${q.x}px;top:${q.y}px"><i></i><b>${l.nom}</b></button>`; }).join("")}
    <div id="pion"><span>${svgPortrait(c.portrait)}</span></div>`;
}
const pointDe = (id) => placer(CADRES[c.carte], c.lieux[id].lon, c.lieux[id].lat);
/** Où est l'armée : dans un lieu, ou quelque part sur la courbe de sa route. */
function placeArmee() {
  if (!e.route) return pointDe(e.lieu);
  const { de, vers, reste, total } = e.route, tracé = [...document.querySelectorAll("#monde .routes path")].find((x) => [`${de}|${vers}`, `${vers}|${de}`].includes(x.dataset.route)), f = Math.max(0.12, (total - reste) / total);
  if (!tracé) return pointDe(de);
  const q = tracé.getPointAtLength(tracé.getTotalLength() * (tracé.dataset.route.startsWith(`${de}|`) ? f : 1 - f));
  return { x: q.x, y: q.y };
}
function borner() {
  const { l, h } = CADRES[c.carte], L = innerWidth, H = innerHeight, kMin = Math.max(L / l, H / h);
  vue.k = Math.max(kMin, Math.min(1.6, vue.k));
  // Le panneau couvre la gauche de l'écran : la carte a le droit de glisser dessous.
  const cache = Math.min(L / 3, $("ici").offsetWidth || 0) / vue.k;
  vue.x = Math.max(L / 2 / vue.k - cache, Math.min(l - L / 2 / vue.k, vue.x)); vue.y = Math.max(H / 2 / vue.k, Math.min(h - H / 2 / vue.k, vue.y));
}
function poser() {
  borner();
  const m = $("monde");
  m.style.transform = `translate(${innerWidth / 2 - vue.x * vue.k}px, ${innerHeight / 2 - vue.y * vue.k}px) scale(${vue.k})`;
  m.style.setProperty("--loupe", 1 / vue.k);
}
/** Le regard suit l'armée, un peu à droite du panneau. */
function centrerSurArmee(net = false) {
  const p = placeArmee(), m = $("monde");
  if (net) vue.k = Math.max(0.78, vue.k);
  vue.x = p.x - 190 / vue.k; vue.y = p.y + 20 / vue.k;
  m.classList.toggle("glisse", !net);
  poser();
}
function brancherCarte() {
  const m = $("campagne"), doigts = new Map();
  let bouge = false;
  $("fond-campagne").addEventListener("pointerdown", (ev) => { doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); bouge = false; });
  addEventListener("pointermove", (ev) => {
    const d = doigts.get(ev.pointerId);
    if (!d || !c) return;
    const dx = ev.clientX - d[0], dy = ev.clientY - d[1];
    if (Math.hypot(dx, dy) > 4 || bouge) { bouge = true; $("monde").classList.remove("glisse"); vue.x -= dx / vue.k; vue.y -= dy / vue.k; d[0] = ev.clientX; d[1] = ev.clientY; poser(); }
  });
  for (const fin of ["pointerup", "pointercancel"]) addEventListener(fin, (ev) => doigts.delete(ev.pointerId));
  m.addEventListener("wheel", (ev) => {
    if (!ev.target.closest("#fond-campagne")) return;
    ev.preventDefault();
    const k0 = vue.k, x = vue.x + (ev.clientX - innerWidth / 2) / k0, y = vue.y + (ev.clientY - innerHeight / 2) / k0;
    vue.k *= Math.exp(-ev.deltaY * 0.0012); borner();
    vue.x = x - (ev.clientX - innerWidth / 2) / vue.k; vue.y = y - (ev.clientY - innerHeight / 2) / vue.k;
    $("monde").classList.remove("glisse"); poser();
  }, { passive: false });
  addEventListener("resize", () => { if (c) poser(); });
}
function survoler(vers) {
  if (!c) return;
  for (const x of document.querySelectorAll("#monde .routes path")) x.classList.toggle("visee", Boolean(vers) && [`${e.lieu}|${vers}`, `${vers}|${e.lieu}`].includes(x.dataset.route));
  for (const b of document.querySelectorAll("#monde .lieu")) b.classList.toggle("visee", b.dataset.lieu === vers);
}

// ---------- Montrer l'état ----------
const RESSOURCES = {
  hommes: { nom: "Hommes", icone: "lourde", sens: "Ton armée. Chaque troupe garde ses morts et son expérience d'une bataille à l'autre." },
  vivres: { nom: "Vivres", icone: "ble", sens: "Combien de temps l'armée peut manger. À zéro, on meurt et on déserte." },
  or: { nom: "Argent", icone: "or", sens: "Il paie les hommes, le blé, et les gens qui changent d'avis. On en gagne surtout en gagnant." },
  moral: { nom: "Courage", icone: "courage", sens: "Il entre avec toi dans la bataille. Le repos, les victoires et tes choix le changent." },
  renom: { nom: "Renom", icone: "laurier", sens: "Ce qu'on dit de toi. Il ouvre des portes, et amène des alliés." },
};
const mot = (v, mots) => mots[Math.min(mots.length - 1, Math.floor(v * mots.length))];
function valeurs(b) {
  return {
    hommes: nombre(b.hommes), vivres: b.vivres < 0.05 ? "Rien" : b.vivres >= 2 ? `${Math.floor(b.vivres / 2)} mois` : b.vivres >= 1 ? "3 semaines" : "Quelques jours",
    or: nombre(b.or), moral: mot(b.moral, ["Brisé", "Bas", "Hésitant", "Bon", "Haut", "Très haut"]), renom: mot(b.renom / 100, ["Inconnu", "On en parle", "Connu", "Craint", "Légendaire"]),
  };
}
const alarme = (k, b) => (k === "vivres" ? b.vivres < 1 : k === "moral" ? b.moral < 0.35 : false);

function montrer() {
  const b = M.bilan(e), v = valeurs(b), d = M.dateDe(c, e.tour);
  $("campagne").classList.toggle("hiver", d.hiver);
  $("temps-qui-passe").innerHTML = `<b>${d.texte}</b><span>${c.nom}</span>`;
  $("ressources").innerHTML = Object.entries(RESSOURCES).map(([k, r]) => `<div class="${alarme(k, b) ? "alarme" : ""}" title="${r.sens}"><i>${svgIcone(r.icone)}</i><span>${r.nom}</span><b>${v[k]}</b>${k === "moral" || k === "renom" ? `<em style="--v:${Math.round(k === "moral" ? b.moral * 100 : b.renom)}%"></em>` : ""}</div>`).join("");
  const routes = M.routes(c, e), ouvertes = new Set(routes.filter((r) => !r.ferme).map((r) => r.vers));
  for (const x of document.querySelectorAll("#monde .lieu")) {
    const id = x.dataset.lieu, la = ouvertes.has(id);
    x.classList.toggle("ici", id === e.lieu && !e.route); x.classList.toggle("la", la); x.classList.toggle("vu", e.visites.includes(id));
    if (la) x.dataset.vers = id; else delete x.dataset.vers;
    x.tabIndex = la ? 0 : -1;
  }
  for (const x of document.querySelectorAll("#monde .routes path")) { const [a, z] = x.dataset.route.split("|"); x.classList.toggle("ouverte", !e.route && ((a === e.lieu && ouvertes.has(z)) || (z === e.lieu && ouvertes.has(a)))); x.classList.toggle("faite", e.visites.includes(a) && e.visites.includes(z)); }
  const p = placeArmee(), pion = $("pion");
  pion.style.left = `${p.x}px`; pion.style.top = `${p.y}px`;
  montrerLieu(routes); montrerTiroir();
}

/** Une phrase pour qui débute, ou pour qui va avoir faim. Jamais deux à la fois. */
function avis(l, reste) {
  const q = M.quinzaines(e), d = M.dateDe(c, e.tour), t = q < 0.05 ? "Il n'y a plus rien à manger. Des hommes partent chaque nuit." : q < 1.5 ? `Il reste ${q < 1 ? "quelques jours" : "trois semaines"} de vivres. ${reste > 20 ? "Cherche du blé ici, ou achètes-en." : "Ici, la terre est vide : il faut marcher."}`
    : e.moral < 0.3 ? "On ne croit plus en toi. Un peu de repos ne serait pas du luxe." : e.tour < 2 ? "Chaque geste prend quinze jours. Marche vers un lieu qui brille, ou prépare-toi avant de partir." : d.mois >= 9 && d.mois <= 10 && !l.quartiers ? "L'hiver arrive. Il se passe mieux dans une ville que dans une tente." : "";
  return t ? `<p class="avis-campagne">${t}</p>` : "";
}

const rudesse = (r) => (r.rude > 0.05 ? "Terrible" : r.rude > 0.015 ? "Dure" : "");
function montrerLieu(routes) {
  const boite = $("ici");
  if (e.route) {
    boite.innerHTML = `<h2>En marche</h2><p>Vers ${c.lieux[e.route.vers].nom}. ${e.route.reste > 1 ? `Encore ${e.route.reste} quinzaines.` : "On y sera dans quinze jours."}</p><div class="gestes"><button type="button" class="geste fort" data-decision="continuer"><b>Continuer</b></button></div>`;
    return;
  }
  const l = c.lieux[e.lieu], ds = M.decisions(c, e), of = M.offres(c, e).filter((o) => o.reste || o.non !== "Plus personne."), b = M.ble(c, e), reste = (l.richesse ?? 0) * (1 - (e.epuise[e.lieu] ?? 0)), attente = Boolean(e.attente || e.fin);
  const geste = (x) => `<button type="button" class="geste" data-decision="${x.cle}"${x.non || attente ? " disabled" : ""}><b>${x.nom}</b><span>${x.effet}</span><em>${x.prix ? `${x.prix} d'argent, ` : ""}15 jours</em></button>`;
  boite.innerHTML = `<h2>${l.nom}</h2><p>${l.texte}</p>${avis(l, reste)}
    <p class="terre">${reste > 130 ? "Terre riche" : reste > 60 ? "De quoi manger" : reste > 12 ? "Presque plus rien" : "Terre vide"}${l.camp === "ennemi" ? ", chez l'ennemi" : l.camp === "ami" ? ", chez des amis" : ""}${l.quartiers ? ". De bons quartiers d'hiver" : ""}.</p>
    <h3>Marcher</h3><div class="gestes">${routes.map((r) => `<button type="button" class="geste route" data-vers="${r.vers}"${r.ferme || attente ? " disabled" : ""}><b>${c.lieux[r.vers].nom}</b><span>${r.ferme ?? r.texte}</span><em>${r.tours * 15} jours${rudesse(r) ? `. ${rudesse(r)}` : ""}</em></button>`).join("") || "<p>Aucune route ne part d'ici.</p>"}</div>
    <h3>Rester</h3><div class="gestes">${ds.map(geste).join("")}</div>
    ${of.length || !b.non || l.camp !== "ennemi" ? `<h3>Acheter</h3><div class="gestes">${b.non && l.camp === "ennemi" ? "" : `<button type="button" class="geste" data-ble${b.non || attente ? " disabled" : ""}><b>Du blé</b><span>${b.non ?? "Quinze jours de vivres pour toute l'armée."}</span><em>${b.prix} d'argent</em></button>`}
    ${of.map((o) => `<button type="button" class="geste" data-recrue="${o.i}"${o.non || e.or < o.prix || attente ? " disabled" : ""}><b>${o.nom}</b><span>${o.non ?? `${nombre(o.lot)} hommes de plus. Il en reste ${nombre(o.reste)}.`}</span><em>${o.prix} d'argent</em></button>`).join("")}</div>` : ""}`;
}

const ETAT = (t) => (!t.hommes ? "Anéantie. Son nom attend de nouveaux hommes." : t.blesses > 60 ? `${nombre(t.blesses)} blessés à soigner` : t.faits.length ? t.faits.at(-1) : "");
function montrerTiroir() {
  const t = $("tiroir");
  t.hidden = !tiroir;
  for (const b of document.querySelectorAll("#campagne [data-tiroir]")) b.setAttribute("aria-pressed", String(b.dataset.tiroir === tiroir));
  if (!tiroir) return;
  if (tiroir === "carnet") {
    t.innerHTML = `<header><h2>Le carnet</h2><button type="button" data-tiroir="carnet" aria-label="Fermer">×</button></header><p class="but"><b>Ce que tu cherches.</b> ${c.but}</p><ol class="carnet">${[...e.carnet].reverse().map((l) => `<li><b>${M.dateDe(c, l.tour).texte}</b>${l.texte}</li>`).join("")}</ol>`;
    return;
  }
  const jumelles = (x) => e.armee.find((y) => y !== x && y.modele === x.modele && y.hommes > 0 && x.hommes > 0 && x.hommes + y.hommes < 9000 && x.hommes <= y.hommes);
  t.innerHTML = `<header><h2>${c.nomArmee}</h2><button type="button" data-tiroir="armee" aria-label="Fermer">×</button></header><p>${e.armes ? `${pluriel(e.armes, "lot")} d'armes en réserve. Un lot équipe trois mille hommes, un cran mieux.` : "Pas d'armes en réserve. On en ramasse sur les champs de bataille."}</p>
    <ol class="troupes">${e.armee.map((x) => { const n = niveauDe(x.points), suivant = NIVEAUX[n + 1], lots = M.lotsPour(x), j = jumelles(x); return `<li class="${x.hommes ? "" : "perdue"}"><i>${svgEmbleme(x.modele)}</i><div><b>${x.nom}</b><span>${nombre(x.hommes)} hommes${x.plein > x.hommes * 1.05 ? ` sur ${nombre(x.plein)}` : ""}</span>
      <span>${x.hommes ? `${NIVEAUX[n].nom}${suivant ? `, encore ${nombre(suivant.seuil - x.points)} points` : ""}. Matériel ${MATERIELS[x.materiel].nom.toLowerCase()}` : ""}</span>${ETAT(x) ? `<em>${ETAT(x)}</em>` : ""}</div>
      <div class="actes">${x.hommes && x.materiel < MATERIELS.length - 1 && e.armes >= lots ? `<button type="button" data-equiper="${x.code}">Équiper (${lots})</button>` : ""}${j ? `<button type="button" data-fondre="${x.code}|${j.code}" title="Les hommes passent dans « ${j.nom} ». Moins de noms, mais des rangs pleins.">Fondre dans ${j.nom.split(" ")[0]}</button>` : ""}</div></li>`; }).join("")}</ol>`;
}

// ---------- Agir ----------
function surClic(ev) {
  const b = ev.target.closest("button");
  if (!b || b.disabled || !c) return;
  const d = b.dataset;
  if (d.tiroir) { tiroir = tiroir === d.tiroir ? null : d.tiroir; branche.son("choisir"); return montrerTiroir(); }
  if (d.quitter !== undefined) { branche.son("choisir"); return branche.quitter(); }
  if (d.centrer !== undefined) return centrerSurArmee();
  if (d.equiper) { M.equiper(e, d.equiper); branche.son("ordre"); }
  else if (d.fondre) { M.fondre(e, ...d.fondre.split("|")); branche.son("ordre"); }
  else if (d.ble !== undefined) { M.acheterBle(c, e); branche.son("choisir"); }
  else if (d.recrue) { M.recruter(c, e, Number(d.recrue)); branche.son("choisir"); }
  else if (d.vers) { branche.son("tour"); M.marcher(c, e, d.vers); return avance(); }
  else if (d.decision) { branche.son(d.decision === "continuer" ? "tour" : "ordre"); M.decider(c, e, d.decision); return avance(); }
  else return;
  garder(); montrer();
}
/** Quinze jours viennent de passer. S'il reste de la route et que rien n'arrive, on continue tout seul. */
function avance() {
  garder(); montrer(); centrerSurArmee();
  clearTimeout(marche);
  if (e.attente || e.fin) { marche = setTimeout(suite, 900); return; }
  if (e.route) marche = setTimeout(() => { if (c && e.route && !e.attente) { M.decider(c, e, "continuer"); avance(); } }, 1100);
}
/** Ce que l'histoire a à dire maintenant. */
function suite() {
  if (!c) return;
  if (e.fin) return montrerFin();
  if (e.attente?.type === "recit") return montrerRecit();
  if (e.attente?.type === "bataille") return montrerBataille();
  $("recit").hidden = true; decor?.arreter();
  montrer();
}

// ---------- Les récits ----------
function ouvrirRecit(nomDecor, html) {
  const r = $("recit");
  (decor ??= new Decor(r.querySelector(".decor"))).montrer(nomDecor ?? "camp");
  r.hidden = false;
  r.querySelector(".page-recit").innerHTML = html;
  r.querySelector(".page-recit").scrollTop = 0;
}
const JUMEAUX = { io: "Io", ia: "Ia" };
function repliques(l) {
  return `<ol class="dits">${l.map(([q, t], i) => { const nom = JUMEAUX[q] ?? (q === c.cle ? c.general : c.voix[q]); return `<li class="${q === "" ? "recit" : JUMEAUX[q] ? q : q === c.cle ? "toi" : "voix"}" style="--i:${i}">${nom ? `<b>${nom}</b>` : ""}<span>${t}</span></li>`; }).join("")}</ol>`;
}
const visages = (l) => { const q = new Set(l.map(([x]) => x)); return ["io", "ia", c.cle].filter((x) => q.has(x)).map((x) => `<span class="visage ${x === c.cle ? "general" : x}">${svgPortrait(x === c.cle ? c.portrait : x)}</span>`).join(""); };
/** Ce qui change, en mots courts : « 400 hommes de moins ». */
function changements(a, b) {
  const l = [], dh = b.hommes - a.hommes, dv = b.vivres - a.vivres, plus = (v) => (v > 0 ? "bon" : "mal");
  if (Math.abs(dh) >= 20) l.push([plus(dh), `${nombre(Math.abs(dh))} hommes ${dh > 0 ? "de plus" : "de moins"}`]);
  if (Math.abs(dv) >= 0.25) l.push([plus(dv), `Vivres : ${virgule(Math.abs(dv) / 2)} mois ${dv > 0 ? "de plus" : "de moins"}`]);
  if (a.or !== b.or) l.push([plus(b.or - a.or), `Argent ${b.or > a.or ? "+" : "−"}${Math.abs(b.or - a.or)}`]);
  if (Math.abs(b.moral - a.moral) >= 0.015) l.push([plus(b.moral - a.moral), b.moral > a.moral ? "Courage en hausse" : "Courage en baisse"]);
  if (Math.abs(b.renom - a.renom) >= 1) l.push([plus(b.renom - a.renom), b.renom > a.renom ? "Renom en hausse" : "Renom en baisse"]);
  if (b.armes !== a.armes) l.push([plus(b.armes - a.armes), `${pluriel(Math.abs(b.armes - a.armes), "lot")} d'armes ${b.armes > a.armes ? "de plus" : "de moins"}`]);
  if (b.tour > a.tour) l.push(["", `${(b.tour - a.tour) * 15} jours ont passé`]);
  return l.length ? `<ul class="change">${l.map(([k, t]) => `<li class="${k}">${t}</li>`).join("")}</ul>` : "";
}

function montrerRecit() {
  const r = M.recitDe(c, e), choix = M.choixDe(r, e);
  ouvrirRecit(r.decor, `<header>${visages(r.texte)}<h2>${r.titre}</h2></header>${repliques(r.texte)}
    <div class="choix" style="--i:${r.texte.length}">${choix.map((x) => `<button type="button" data-choix="${x.i}"${x.non ? " disabled" : ""}>${x.texte}${x.non ? `<span>${x.non}</span>` : ""}</button>`).join("")}</div>`);
  $("recit").onclick = (ev) => {
    const b = ev.target.closest("[data-choix]");
    if (!b || b.disabled) return;
    branche.son("ordre");
    const fait = M.choisir(c, e, Number(b.dataset.choix));
    if (!fait) return;
    garder(); montrer();
    const change = changements(fait.avant, fait.apres), dit = Array.isArray(fait.suite) ? fait.suite : null;
    if (!dit && !change && !r.vrai) return apres();
    ouvrirRecit(r.decor, `<header>${dit ? visages(dit) : ""}<h2>${r.titre}</h2></header><p class="choisi">${b.firstChild.textContent}</p>${dit ? repliques(dit) : ""}${change}
      ${r.vrai ? `<details class="vrai"><summary>Ce qui s'est vraiment passé</summary><p>${r.vrai}</p><p class="source">${r.source}</p></details>` : ""}<div class="choix" style="--i:${dit?.length ?? 0}"><button type="button" class="majeur" data-suite>Continuer</button></div>`);
    $("recit").onclick = (ev2) => { if (ev2.target.closest("[data-suite]")) { branche.son("choisir"); apres(); } };
  };
}
function apres() {
  M.poursuivre(c, e); garder();
  if (e.attente || e.fin) return suite();
  $("recit").hidden = true; decor?.arreter(); montrer(); centrerSurArmee();
  // Le récit a coupé une marche : elle reprend là où elle en était.
  if (e.route) marche = setTimeout(() => { if (c && e.route && !e.attente) { M.decider(c, e, "continuer"); avance(); } }, 900);
}

// ---------- Les batailles ----------
const effectif = (k) => k.bataille.flatMap((t) => t.ligne ?? [t]).reduce((s, t) => s + t.hommes, 0);
function montrerBataille() {
  const b = M.preparerBataille(c, e, e.attente.cle, { armeeDe, BATAILLES }), [moi, lui] = b.camps, a = effectif(moi), z = effectif(lui), part = Math.round((100 * a) / (a + z));
  ouvrirRecit(b.decor, `<header><h2>${b.nom}</h2></header><p class="quand">${majuscule(b.date)}</p>
    <div class="face"><div><b>${moi.nom}</b><span>${nombre(a)} hommes</span></div><em style="--v:${part}%"></em><div><b>${lui.nom}</b><span>${nombre(z)} hommes, ${lui.chef}</span></div></div>
    <p>${moi.defi}</p><p class="oeil">Le coup d'œil compte les rangs…</p>
    <div class="choix"><button type="button" class="majeur" data-livrer>Commander toi-même</button><button type="button" data-confier>Laisser faire tes officiers<span>Ils jouent la bataille selon tes habitudes. Ils sont prudents, et moins malins que toi.</span></button></div>`);
  const moment = e;
  if (e.difficulte === "realiste") $("recit").querySelector(".oeil").remove();
  else demander({ estimer: true, bataille: b }).then(({ chance }) => {
    const p = $("recit").querySelector(".oeil");
    if (e !== moment || !p) return;
    p.innerHTML = chance === undefined ? "" : `<b>Le coup d'œil</b> : ${chance > 0.8 ? "tu devrais gagner" : chance > 0.58 ? "plutôt pour toi" : chance > 0.42 ? "personne ne sait" : chance > 0.2 ? "plutôt contre toi" : "presque perdu d'avance"} (${Math.round(chance * 100)} % sans ruse ni terrain bien choisi).`;
  });
  $("recit").onclick = (ev) => {
    if (ev.target.closest("[data-livrer]")) { branche.son("tour"); garder(); $("recit").hidden = true; decor?.arreter(); return branche.livrer(b, { difficulte: e.difficulte, force: e.force, general: c.portrait }); }
    if (ev.target.closest("[data-confier]")) {
      branche.son("tour");
      ouvrirRecit(b.decor, `<header><h2>${b.nom}</h2></header><p class="attente">Tu regardes d'une colline. On n'entend presque rien, d'ici.</p>`);
      demander({ bataille: b, graine: (Math.random() * 1e9) >>> 0, general: c.portrait }).then((r) => { if (e !== moment) return; if (r.panne) { console.warn(r.panne); return montrerBataille(); } rapporter(r.resultat); });
    }
  };
}
/** La bataille est finie, ici ou là-bas : la campagne compte ses morts. */
export function rapporter(resultat) {
  const b = c.batailles[e.attente.cle], bilan = M.conclure(c, e, resultat);
  garder(); montrer();
  $("campagne").hidden = false;
  const perdues = bilan.troupes.filter((t) => t.perdue), montees = bilan.troupes.filter((t) => t.niveau);
  ouvrirRecit(bilan.gagne ? b.decor : "apres", `<header><h2>${bilan.gagne ? "Victoire" : bilan.gagne === false ? "Défaite" : "Personne n'a gagné"}</h2></header><p class="quand">${b.nom}${resultat.minutes ? `, ${resultat.minutes} minutes` : ""}</p>
    <dl class="compte"><div><dt>Tes morts</dt><dd>${nombre(bilan.morts)}</dd></div><div><dt>Tes blessés</dt><dd>${nombre(bilan.blesses)}</dd></div><div><dt>Perdus en face</dt><dd>${nombre(bilan.ennemis.pertes)}</dd></div>${bilan.butin ? `<div><dt>Argent pris</dt><dd>${bilan.butin}</dd></div>` : ""}${bilan.armes ? `<div><dt>Lots d'armes</dt><dd>${bilan.armes}</dd></div>` : ""}</dl>
    ${montees.length ? `<p>${montees.map((t) => `<b>${t.nom}</b> : ${t.niveau.toLowerCase()}`).join(". ")}.</p>` : ""}${perdues.length ? `<p class="deuil">${perdues.length > 1 ? "N'existent plus" : "N'existe plus"} : ${perdues.map((t) => t.nom).join(", ")}.</p>` : ""}
    ${b.vrai || b.comme ? `<details class="vrai"><summary>Ce qui s'est vraiment passé</summary><p>${b.vrai ?? BATAILLES[b.comme].recit}</p><p class="source">${b.source ?? BATAILLES[b.comme].source}</p></details>` : ""}<div class="choix"><button type="button" class="majeur" data-suite>Continuer</button></div>`);
  branche.musique(c.nation);
  $("recit").onclick = (ev) => { if (ev.target.closest("[data-suite]")) { branche.son("choisir"); apres(); } };
}
/** On a quitté la bataille avant la fin : elle attend toujours. */
export function reprendre() { $("campagne").hidden = false; branche.musique(c.nation); suite(); }

function montrerFin() {
  const f = c.fins[e.fin], d = M.dateDe(c, e.tour);
  garder();
  ouvrirRecit(f.decor, `<header>${visages(f.texte)}<h2>${f.titre}</h2></header>${repliques(f.texte)}
    <dl class="compte"><div><dt>Date</dt><dd>${d.texte}</dd></div><div><dt>Encore debout</dt><dd>${nombre(M.hommesDe(e))}</dd></div><div><dt>Morts chez toi</dt><dd>${nombre(e.morts ?? 0)}</dd></div><div><dt>Tombés en face</dt><dd>${nombre(e.tues ?? 0)}</dd></div><div><dt>Batailles</dt><dd>${e.batailles}</dd></div></dl>
    <details class="vrai" open><summary>Ce qui s'est vraiment passé</summary><p>${f.vrai}</p><p class="source">${f.source}</p></details>
    <div class="choix"><button type="button" class="majeur" data-suite>Revenir aux campagnes</button></div>`);
  branche.musique(f.bien ? "victoire" : "defaite");
  $("recit").onclick = (ev) => { if (ev.target.closest("[data-suite]")) { branche.son("choisir"); branche.quitter(); } };
}
