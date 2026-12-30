// Io et Ia : leurs visages, leurs mains sur la carte, leurs voix écrites.
import { BATAILLE, DUELS, FINS, HISTOIRES, TERRAINS } from "./dialogues.js";
import { DUELS_INTIMES, FINS_INTIMES, INTIMES } from "./dialogues-jumeaux.js";
import { GENERAUX } from "../generaux/index.js";
import { reglages } from "./reglages.js";
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id);
// ---------- Les mains ----------
// Des images en relief, calculées hors du jeu (voir `jeu/mains/LISEZMOI.md`), avec leur ombre portée.
// L'ancre est le point qui se pose sur la carte : le bout de l'index, ou le milieu de la paume.
// Fractions de l'image ; celles d'Ia sont en miroir, et déjà éclairées pour être tournées d'un demi-tour.
const MAIN = { large: 884, haut: 1196, ancres: { pointe: [0.47, 0.085], plate: [0.52, 0.33], poing: [0.52, 0.27] } };
const imagesMains = {};
/** Chargées d'avance, au repos : la première main n'arrive pas en retard. */
export function preparerMains() {
  for (const qui of ["io", "ia"]) for (const pose of Object.keys(MAIN.ancres)) {
    const i = new Image();
    i.src = new URL(`./mains/${qui}-${pose}.webp`, import.meta.url).href; i.alt = ""; i.decoding = "async"; i.draggable = false;
    imagesMains[qui + pose] = i;
  }
}

const temps = (texte) => 1500 + texte.length * 52;

/** La scène : deux visages face à face, une phrase à la fois, et parfois une main sur la carte. */
export class Jumeaux {
  constructor() {
    preparerMains();
    this.joueur = "io"; this.vues = new Set(); this.file = null; this.minuterie = 0; this.dernier = -1e9;
    for (const q of ["io", "ia"]) {
      const m = document.createElement("div");
      m.className = `main ${q}`; m.hidden = true;
      $("mains").append(m);
    }
    $("scene").addEventListener("click", () => this.suivant());
  }

  /** Io est toujours à gauche, Ia à droite : deux visages qui se regardent. */
  commencer(joueur, cote = null, generaux = null) {
    this.joueur = joueur.toLowerCase(); this.cote = cote; this.vues.clear(); this.taire(); this.dits = new Set();
    // Les généraux simulés, rangés sous le jumeau qui les a choisis.
    const autre = this.joueur === "io" ? "ia" : "io";
    this.generaux = { [this.joueur]: generaux?.io ?? null, [autre]: generaux?.ia ?? null };
    $("scene").innerHTML = `<span class="visage io">${svgPortrait("io")}</span><p aria-live="polite"><b></b><span></span></p><span class="visage ia">${svgPortrait("ia")}</span>`;
  }

  /** Traduit « moi », « autre », 0 ou 1 en Io ou Ia. */
  nommer(qui) {
    const autre = this.joueur === "io" ? "ia" : "io";
    if (qui === "moi") return this.joueur;
    if (qui === "autre") return autre;
    if (qui === "mongeneral") return this.joueur;
    if (qui === "songeneral") return autre;
    if (qui === 0 || qui === 1) return qui === this.cote ? this.joueur : autre;
    return qui;
  }

  /** Joue un échange. `main` : le geste ; `cible` : le point de l'écran montré du doigt. */
  dire(texte, { main = null, cible = null, bref = false } = {}) {
    if (!reglages.jumeaux || !texte?.length) return;
    this.taire();
    this.file = { texte, i: -1, bref };
    this.dernier = performance.now();
    if (main && reglages.mains) this.tendre(this.nommer(texte.find(([q]) => q !== "")?.[0] ?? "autre"), main, cible);
    this.suivant();
  }

  suivant() {
    clearTimeout(this.minuterie);
    const f = this.file;
    if (!f || ++f.i >= f.texte.length) return this.taire();
    const [qui, phrase] = f.texte[f.i], nom = this.nommer(qui), s = $("scene");
    s.hidden = false;
    s.dataset.voix = nom || "recit";
    s.classList.toggle("bref", f.bref);
    const p = s.querySelector("p"), chef = /general$/.test(qui) ? this.generaux[nom] : null;
    // Quand un général parle, son visage prend la place du jumeau qui l'a choisi.
    for (const q of ["io", "ia"]) {
      const v = s.querySelector(`.visage.${q}`), voulu = q === nom && chef ? chef : q;
      if ((v.dataset.qui ?? q) !== voulu) { v.dataset.qui = voulu; v.innerHTML = svgPortrait(voulu); }
    }
    p.querySelector("b").textContent = chef ? GENERAUX[chef].nom : nom ? (nom === "io" ? "Io" : "Ia") : "";
    p.querySelector("span").textContent = phrase;
    p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
    this.minuterie = setTimeout(() => this.suivant(), temps(phrase) * (f.bref ? 0.85 : 1));
  }

  taire() {
    clearTimeout(this.minuterie);
    this.file = null;
    if ($("scene")) $("scene").hidden = true;
    this.retirer();
  }

  /** La main d'Io vient du bas, celle d'Ia du haut : ils sont assis face à face. */
  tendre(qui, pose, cible) {
    const image = imagesMains[qui + pose];
    if (!image?.complete || !image.naturalWidth) return;
    // Grandeur nature, ou presque : environ une fois et demie une vraie main sur un écran courant.
    const m = $("mains").querySelector(`.${qui}`), haut = qui === "ia", l = innerWidth, h = innerHeight, large = Math.max(400, Math.min(640, h * 0.58)), ht = large * MAIN.haut / MAIN.large;
    const [fx, fy] = MAIN.ancres[pose], ax = (haut ? 1 - fx : fx) * large, ay = fy * ht;
    // Une main ne vient jamais couvrir les panneaux : on garde la cible au milieu de la carte.
    const x = Math.max(400, Math.min(l - 420, cible?.[0] ?? l * (haut ? 0.6 : 0.48))), y = haut ? Math.max(200, Math.min(h * 0.46, cible?.[1] ?? h * 0.3)) : Math.max(h * 0.5, Math.min(h - 230, cible?.[1] ?? h * 0.62));
    const penche = Math.max(-24, Math.min(24, (x - l / 2) / 24)) * (haut ? -1 : 1);
    m.replaceChildren(image);
    image.style.width = `${large}px`; image.style.transformOrigin = `${ax}px ${ay}px`;
    m.style.setProperty("--x", `${x - ax}px`); m.style.setProperty("--y", `${y - ay}px`);
    m.style.setProperty("--r", `${(haut ? 180 : 0) + penche}deg`);
    // De quel côté elle entre et repart : le long du bras.
    const a = ((haut ? 180 : 0) + penche) * Math.PI / 180;
    m.style.setProperty("--dx", `${-Math.sin(a) * ht}px`); m.style.setProperty("--dy", `${Math.cos(a) * ht}px`);
    m.hidden = false; m.classList.remove("sort");
    void m.offsetWidth;
    m.classList.add("entre");
  }
  retirer() {
    for (const m of $("mains").children) if (!m.hidden && !m.classList.contains("sort")) {
      m.classList.remove("entre"); m.classList.add("sort");
      setTimeout(() => { if (m.classList.contains("sort")) m.hidden = true; }, 650);
    }
  }

  /** Ce qu'un des deux généraux dirait maintenant, une seule fois par bataille et par occasion. */
  motDuGeneral(situations) {
    const autre = this.joueur === "io" ? "ia" : "io", QUAND = { debut: ["debut", "debut"], jegagne: ["avantage", "danger"], jeperds: ["danger", "avantage"] };
    for (const { quand } of situations) for (const [i, qui] of [[1, "songeneral"], [0, "mongeneral"]]) {
      const cle = this.generaux?.[i ? autre : this.joueur], occasion = QUAND[quand]?.[i];
      if (!cle || !occasion || this.dits.has(qui + occasion)) continue;
      this.dits.add(qui + occasion);
      return [[qui, unDe(GENERAUX[cle].paroles[occasion])]];
    }
    return null;
  }

  /** Choisit un échange jamais entendu dans cette partie, pour la première situation qui en a un. */
  choisir(situations, { film = false } = {}) {
    for (const { quand, cible } of situations) {
      const libre = (d) => d.quand === quand && Boolean(d.film) === film && !this.vues.has(d);
      const d = preferer(INTIMES.filter((x) => x.pour === this.joueur && libre(x)), BATAILLE.filter(libre));
      if (d) { this.vues.add(d); return { ...d, cible }; }
    }
    return null;
  }
}

const unDe = (l) => l[Math.floor(Math.random() * l.length)];
/** Deux fois sur trois, ce que seuls ces deux-là se diraient. */
function preferer(intimes, communs) { return unDe(intimes.length && (!communs.length || Math.random() < 0.66) ? intimes : communs); }

/** Ce qu'ils se disent avant que la bataille commence. */
export function avantBataille({ bataille, carte, mienne, leur, joueur = "Io" }) {
  if (bataille) return HISTOIRES[bataille].avant;
  const l = DUELS.filter((d) => d.armees && d.armees[0] === mienne && d.armees[1] === leur), communs = DUELS.filter((d) => !d.armees);
  return [...unDe(TERRAINS[carte] ?? TERRAINS.hasard), ...(l.length && Math.random() < 0.45 ? unDe(l) : preferer(DUELS_INTIMES.filter((d) => d.pour === joueur.toLowerCase()), communs)).texte];
}

/** Et après. `gagnant` : le numéro de l'armée victorieuse dans une vraie bataille. */
export function apresBataille({ bataille, gagnant, gagne, joueur = "Io" }) {
  if (bataille && gagnant != null) return HISTOIRES[bataille].fin[gagnant];
  const issue = gagne ? "victoire" : "defaite";
  return preferer(FINS_INTIMES[issue].filter((d) => d.pour === joueur.toLowerCase()), FINS[issue].map((texte) => ({ texte }))).texte;
}

/** Traduit les faits d'un tour en situations de dialogue, de la plus grave à la plus banale. */
export function situationsJumeaux(partie, montrer) {
  const { film, etat, camp } = partie, s = [], a = (quand, e) => s.push({ quand, cible: e && montrer(e.x, e.y) });
  const trouver = (type, mien) => film?.nouvelles.find((e) => e.type === type && (e.camp === camp) === mien);
  const reste = (c) => { const l = etat.unites.filter((u) => u.camp === c); return l.filter((u) => !u.fuite && !u.perdue).length / l.length; };
  const moi = reste(camp), lui = reste(camp === "io" ? "ia" : "io");
  if (!film) return etat.tour === 0 ? [{ quand: "debut" }] : [];
  for (const [type, mien, quand] of [["chefmort", true, "mamort"], ["chefmort", false, "samort"], ["camp", true, "moncamp"], ["camp", false, "soncamp"], ["general", true, "mongeneral"], ["general", false, "songeneral"], ["aneantie", true, "maperte"], ["aneantie", false, "saperte"], ["poche", true, "mapoche"], ["poche", false, "sapoche"]]) { const e = trouver(type, mien); if (e) a(quand, e); }
  if (etat.rapports.some((r) => r.camp === camp)) { const r = etat.rapports.find((x) => x.camp === camp); a("refus", partie.unite(r.id)); }
  if (moi < 0.6 && moi < lui - 0.15) a("jeperds"); else if (lui < 0.6 && lui < moi - 0.15) a("jegagne");
  for (const [type, mien, quand] of [["fuite", true, "mafuite"], ["fuite", false, "safuite"], ["flanc", true, "monflanc"], ["flanc", false, "sonflanc"], ["releve", true, "releve"], ["brisee", true, "brisee"], ["brisee", false, "brisee"], ["rallie", true, "rallie"], ["javelots", true, "javelots"]]) { const e = trouver(type, mien); if (e) a(quand, e); }
  const las = etat.unites.find((u) => u.camp === camp && u.fatigue > 0.55 && !u.fuite && !u.perdue);
  if (las) a("fatigue", las);
  if (etat.unites.some((u) => u.engage)) { a("melee"); a("choc"); }
  if (etat.tour >= 7) a("longue");
  a("calme");
  return s;
}
