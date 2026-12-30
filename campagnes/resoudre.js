// « Laisser faire tes officiers » : la bataille se joue vraiment, avec les règles du jeu, mais sans toi.
// Tourne dans Node pour les tests, et dans un fil séparé dans le navigateur (jeu/fil-campagne.js).
import { CARTES } from "../cartes/index.js";
import { doctrineDe, GENERAUX } from "../generaux/index.js";
import { batirSeul } from "../ia/chantier.js";
import { appliquerPlan, evaluer, PLANS } from "../ia/regles.js";
import { armeesBataille, assecher, planterCamps, reglesBataille } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { porteeVue } from "../moteur/meteo.js";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";
import { resumer } from "./moteur.js";

const reliefs = new Map();
/** Met les deux armées face à face, comme le fait le jeu. */
export function monter(b, graine = 1) {
  const carte = CARTES[b.carte];
  if (!reliefs.has(b.carte)) reliefs.set(b.carte, creerRelief(carte));
  const relief = reliefs.get(b.carte), { unites, places: p, echelle } = armeesBataille(b, 0), places = planterCamps(relief, p);
  return creerBataille({ relief, unites: assecher(unites, relief, places), places, echelle, graine, grade: 3, brouillard: true, nations: { io: b.camps[0].nation, ia: b.camps[1].nation }, ...reglesBataille(b, 0) });
}

/** `b` : une bataille de preparerBataille. `general` : la clé d'un général simulé, ou rien. */
export function resoudre(b, graine = 1, general = null, suivre = null) {
  const etat = monter(b, graine), { relief } = etat;
  const effets = creerEffets(relief, () => porteeVue(etat)), leur = b.camps[1].plan ?? PLANS[0];
  etat.leger = true;
  // Les mêmes consignes que l'Ia donne à ses troupes avant de commencer.
  for (const u of etat.unites) if (!u.consignes.length) u.consignes = [u.type === "legere" ? ["approche", "replier"] : u.type === "cavalerie" ? ["recule", "charger"] : ["flanc", "face"]].map(([si, alors]) => ({ si, alors, faite: false }));
  // Un officier essaie deux ou trois façons de faire sur une carte, puis s'y tient : il n'est pas toi.
  if (b.camps[0].trousse) batirSeul(etat, "io", b.camps[0].travail ?? 0, b.siege === 1 ? "siege" : 0.5);
  const plans = [b.camps[0].plan, ...(doctrineDe(general in GENERAUX ? general : null)?.plans ?? []).slice(0, 2), b.siege === 1 ? PLANS[0] : b.siege === 0 ? PLANS[14] : PLANS[3]].filter((p) => p && !(b.siege === 1 && p.rythme === "attendre"));
  let mien = plans[0], meilleure = -1;
  for (const plan of plans) {
    const reve = { ...etat, unites: etat.unites.map((u) => ({ ...u, faits: { ...u.faits }, consignes: u.consignes.map((x) => ({ ...x })) })), rapports: [], pouls: new Map(), contacts: new Map(), grain: 77, camps: JSON.parse(JSON.stringify(etat.camps)), ouvrages: etat.ouvrages.map((o) => ({ ...o })), moments: [], dureeTour: 180 };
    for (let k = 0; k < 5 && !reve.fin; k++) jouerTour(reve, new Map([...appliquerPlan(reve, "io", plan), ...appliquerPlan(reve, "ia", leur)]));
    const note = evaluer(reve, "io");
    if (note > meilleure) { meilleure = note; mien = plan; }
  }
  while (!etat.fin && etat.tour < 60) { jouerTour(etat, new Map([...appliquerPlan(etatConnu(etat, "io", effets), "io", mien), ...appliquerPlan(etatConnu(etat, "ia", effets), "ia", leur)])); suivre?.(etat); }
  return { ...resumer(etat), plan: mien.nom };
}
