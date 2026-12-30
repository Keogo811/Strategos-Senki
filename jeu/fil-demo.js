// Derrière le menu, deux armées se battent pour de vrai : mêmes règles, mêmes cartes, des plans tirés
// au sort. Tout est calculé dans ce fil séparé, un tour d'avance, pour ne jamais ralentir le menu.
import { ARMEES } from "../armees/index.js";
import { appliquerPlan, choisirGeneral, PLANS, seDeployer } from "../ia/regles.js";
import { armees, assecher, planterCamps, profil } from "../moteur/armees.js";
import { creerBataille, jouerTour, photographier } from "../moteur/bataille.js";
import { nommerGeneral } from "../moteur/general.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";

const unDe = (l) => l[Math.floor(Math.random() * l.length)];
let relief = null, effets = null, places = null, etat = null, plans = null, nations = null;

function nouvelle() {
  // Toutes les armées y passent, avec leurs éléphants et leurs chameaux.
  const nation = (c) => c.split("/")[0], io = unDe(ARMEES), ia = unDe(ARMEES.filter((c) => nation(c) !== nation(io)));
  nations = { io: nation(io), ia: nation(ia) };
  // Des plans qui vont au contact : personne ne regarde deux armées s'attendre.
  const hardis = PLANS.filter((p) => p.rythme === "assaut");
  plans = { io: unDe(hardis), ia: unDe(PLANS) };
  etat = creerBataille({ relief, unites: assecher(armees({ io, ia }, undefined, { io: profil(io), ia: profil(ia) }), relief, places), places, grade: 4, brouillard: false, graine: (Math.random() * 4294967296) >>> 0 });
  for (const c of ["io", "ia"]) { seDeployer(etat, c); nommerGeneral(etat, choisirGeneral(etat, c, Math.random())); }
}

const ordres = () => new Map(["io", "ia"].flatMap((c) => [...appliquerPlan(etatConnu(etat, c, effets), c, plans[c])]));
const alleger = (l) => l.filter((_, i) => i % 2 === 0);

function suite() {
  const neuve = !etat || etat.fin;
  if (neuve) nouvelle();
  let avant = null, film = null, depuis = 0;
  // On saute la marche d'approche : le rideau s'ouvre un peu avant le premier choc.
  for (let i = 0; i < 14; i++) {
    avant = photographier(etat); film = jouerTour(etat, ordres());
    const choc = film.evenements.find((e) => ["choc", "flanc", "brisee"].includes(e.type));
    if (!neuve || choc || etat.fin) { depuis = neuve && choc ? Math.max(0, choc.t - 22) : 0; break; }
  }
  const { relief: _, pouls, contacts, ...reste } = avant;
  postMessage({ neuve, etat: { ...reste, unites: avant.unites.map(({ fiche, ...u }) => u) }, nations, depuis, film: { ...film, images: alleger(film.images), prises: alleger(film.prises), pas: film.pas * 2 } });
}

onmessage = ({ data }) => {
  if (data.carte) { relief = creerRelief(data.carte); effets = creerEffets(relief); places = planterCamps(relief); etat = null; }
  suite();
};
