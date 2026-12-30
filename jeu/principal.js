import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { BATAILLES } from "../batailles/index.js";
import { ARMEES } from "../armees/index.js";
import { carteAuHasard, CARTES, LIBRES } from "../cartes/index.js";
import { armees, armeesBataille, assecher, planterCamps, reglesBataille } from "../moteur/armees.js";
import { porteeVue } from "../moteur/meteo.js";
import { TROUSSES } from "../moteur/ouvrages.js";
import { creerEffets } from "../moteur/terrain.js";
import { fiche } from "../moteur/unites.js";
import { choisirGeneral, FORCES, seDeployer } from "../ia/regles.js";
import { batirSeul } from "../ia/chantier.js";
import { nommerGeneral } from "../moteur/general.js";
import { doctrineDe, GENERAUX, generalNomme, posteDe } from "../generaux/index.js";
import { filmer, preparerLecon } from "../ia/lecon.js";
import { creerAdversaire } from "./adversaire.js";
import { dessinerCamp, nommerCamp } from "./dessin-camps.js";
import { Vue } from "./vue.js";
import { Fond } from "./fond.js";
import { Partie } from "./partie.js";
import { PartieRealiste } from "./realiste.js";
import { Commandes } from "./commandes.js";
import { Sons } from "./sons.js";
import { svgIcone } from "./icones.js";
import { apresBataille, avantBataille, Jumeaux, situationsJumeaux } from "./jumeaux.js";
import { COMMENCEMENT, PREMIERE_LECON } from "./dialogues.js";
import { SITE, versLeLivre } from "./livres.js";
import { Musique } from "./musique.js";
import { prologue } from "./prologue.js";
import { decorDe } from "./decors.js";
import { animerVisages } from "./visages.js";
import { remplirManuel } from "./manuel.js";
import { dessinerSignes } from "./signes.js";
import { brancherMenu, eteindreMenu, choixDuJoueur, ouvrirPage, pageDuMenu } from "./menu.js";
import { choisirAnecdote } from "./anecdotes.js";
import { brancherConsignes, ouvrirConsignes } from "./consignes.js";
import { regler, reglages } from "./reglages.js";
import { construire, mettreAJour, montrerOrdre } from "./interface.js";
import { BON, decrireSol } from "./textes.js";
import {
  choisirPalettes, dessinerEnseigne, dessinerLancers, dessinerMorts, dessinerOrdre, dessinerPoussiere, dessinerSelection, dessinerUnite, placerEnseignes,
} from "./dessin-unites.js";
import { commencerImage } from "./figurines.js";
import { dessinerOuvrages, dessinerTirs } from "./dessin-ouvrages.js";
import { dessinerCiel } from "./ciel.js";
import { brancherChantier, plier } from "./chantier.js";
import { brancherCampagne, campagneOuverte, fermerCampagne, ouvrirCampagne, rapporter, reprendre, sauvegarde } from "./campagne.js";
import { resumer } from "../campagnes/moteur.js";
import { brancherRegard, mettreAJourRegard } from "./regard.js";
import { arreterEcole, brancherEcoleJumeaux } from "./ecole-jumeaux.js";
import { poidsDe } from "./carnet.js";
import { dessinerCavaliers, dessinerRoutes } from "./messagers.js";
import { dessinerMontres, Ecole } from "./ecole.js";
import { ECOLE } from "../batailles/ecole.js";
import { Demo } from "./demo.js";

const $ = (id) => document.getElementById(id);
/** La nation d'un camp, et pas celle de sa première troupe : il y a des mercenaires partout. */
const nationDe = (p, camp) => p.etat.nations?.[camp] ?? "grec";
// Quatre voix enregistrées pour neuf peuples : chacun crie comme son plus proche voisin.
const CRIS = { macedoine: "grec", epire: "grec", cesar: "rome", gaule: "carthage", germains: "carthage", parthes: "perse" };
const toile = $("carte"), ctx = toile.getContext("2d");
const options = new URLSearchParams(location.search);
const sons = new Sons(), musique = new Musique(), jumeaux = new Jumeaux();
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

let relief = creerRelief(CARTES.vallee), effets = creerEffets(relief), quandPret = null;
const vue = new Vue(relief);
let noms = { io: "Io", ia: "Ia" }, demande = 0, avant = 0, densite = 1, accueil = true, dernierT = 0;
let partie = nouvellePartie({ difficulte: "facile" }), commandes = null, voile = null;

const fond = new Fond(relief, { pret: () => { quandPret?.(); quandPret = null; if (!peint) { peint = true; quandMenuPret(); } redessiner(); } });
let peint = false;
/** Le paysage du menu s'efface quand une bataille se joue enfin derrière lui. */
function quandMenuPret(essais = 0) {
  if (!demo?.partie && essais < 60 && accueil) return void setTimeout(() => quandMenuPret(essais + 1), 500);
  document.body.classList.add("peint");
  setTimeout(() => { if (pageDuMenu() === "titre") eteindreMenu(); }, 1500);
}

function nouvellePartie({ difficulte, grade = 4, mienne = "grec", leur = "grec", armees: voulues = { io: mienne, ia: leur }, bataille = null, cote = 0, qualite = {}, force = "rivale", meteo = null, travail = 0, generaux = null, place = "general", generation, joueur = "Io", donnee = null }) {
  // ?duree=180 essaie des tours plus longs, sans toucher au code.
  const duree = Number(options.get("duree")), ecole = bataille === "ecole", b = donnee ?? (ecole ? ECOLE : BATAILLES[bataille]);
  const { unites, places: prevues, echelle } = b ? armeesBataille(b, cote) : { unites: armees(voulues, undefined, qualite) };
  const places = planterCamps(relief, prevues);
  const etat = creerBataille({
    relief, unites: assecher(unites, relief, places), places, grade, echelle, brouillard: difficulte !== "facile", graine: (Math.random() * 4294967296) >>> 0,
    nations: b ? { io: b.camps[cote].nation, ia: b.camps[1 - cote].nation } : { io: mienne, ia: leur },
    ...(b ? reglesBataille(b, cote) : meteo && { meteo: { cle: meteo, pour: Math.random() < 0.5 ? "io" : "ia" } }), ...(duree >= 20 && duree <= 600 && { dureeTour: duree }),
  });
  if (!b) { // dans une vraie bataille, elle garde le déploiement et le chef historiques
    seDeployer(etat, "ia");
    nommerGeneral(etat, choisirGeneral(etat, "ia", posteDe(generaux?.ia) ?? Math.random()));
    if (generaux?.io) nommerGeneral(etat, choisirGeneral(etat, "io", posteDe(generaux.io)));
    if (travail && !accueil) batirSeul(etat, "ia", travail, Math.random());
  }
  // Un jumeau qui a appris joue avec son propre réseau, et avec ce qu'il a retenu dans ce navigateur.
  const jumeauDe = (camp) => ((camp === "io") === (joueur === "Io") ? "io" : "ia"), eleveDe = (camp) => ({ qui: jumeauDe(camp), generation, poids: generation === undefined ? poidsDe(jumeauDe(camp)) : null });
  const cerveau = (camp) => creerAdversaire({ carte: relief.carte, relief, effets, force, camp, doctrine: doctrineDe(generaux?.[camp]), eleve: eleveDe(camp) });
  const adversaire = accueil ? { penser: () => ({ ordres: new Map() }) } : cerveau("ia");
  // Pendant la leçon, son premier tour est écrit d'avance : ses lignes avancent, ses frondeurs restent seuls.
  const lecon = { penser: (e) => (e.tour > 0 ? adversaire.penser(e) : { ordres: new Map(e.unites.filter((u) => u.camp === "ia").map((u) => [u.id, u.type === "lourde" ? { type: "marcher", etape: 0, chemin: [[u.x - 120, u.y]] } : { type: "tenir", etape: 0 }])) }), arreter: () => adversaire.arreter?.() };
  const p = new (difficulte === "realiste" && !accueil && !ecole && place !== "observateur" ? PartieRealiste : Partie)(etat, ecole && !accueil ? lecon : adversaire);
  p.generaux = generaux ?? {};
  if (place === "observateur" && !accueil && !ecole) {
    const appris = FORCES[force].apprend, quoi = `${FORCES[force].nom}${appris && generation !== undefined ? `, génération ${generation}` : ""}`;
    p.autre = cerveau("io");
    p.cerveaux = { io: quoi, ia: quoi };
    p.eleves = Object.fromEntries(["io", "ia"].map((c) => [c, appris && !generaux?.[c] ? jumeauDe(c) : null]));
  }
  p.bataille = ecole ? null : b ?? null; p.cote = cote;
  const moi = b?.camps[cote];
  const heures = moi ? moi.travail : travail;
  if (heures && !accueil && !p.spectateur) p.chantier = { trousse: TROUSSES[moi?.trousse ?? "campagne"], travail: heures, reste: heures, type: null };
  return p;
}

function redessiner() { demande ||= requestAnimationFrame(cadre); }

/** Une erreur de dessin ne doit pas laisser un écran vide pour toujours. */
function cadre(maintenant) {
  demande = 0;
  const dt = Math.min(0.1, (maintenant - avant) / 1000 || 0);
  avant = maintenant;
  let continuer = false;
  try { continuer = dessiner(dt, maintenant); } catch (e) { console.error(e); }
  if (continuer) redessiner(); else avant = 0;
}

function dessiner(dt, maintenant) {
  const touches = commandes.touches, v = 480 * dt;
  if (accueil) return dessinerDemo(dt, maintenant);
  const appuie = (...noms) => noms.some((k) => touches.has(k)); // les flèches, ou ZQSD
  if (appuie("ArrowLeft", "KeyA")) vue.deplacer(v, 0);
  if (appuie("ArrowRight", "KeyD")) vue.deplacer(-v, 0);
  if (appuie("ArrowUp", "KeyW")) vue.deplacer(0, v);
  if (appuie("ArrowDown", "KeyS")) vue.deplacer(0, -v);
  if (touches.has("KeyQ")) vue.tourner(-1.1 * dt);
  if (touches.has("KeyE")) vue.tourner(1.1 * dt);
  const bouge = [...touches].some((k) => /^(Arrow|Key)/.test(k));
  fond.suivre(vue.angle);
  const enFilm = partie.avancer(dt) && partie.phase === "film";
  if (partie.film && !enFilm && dernierT) finDuFilm();

  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#17100d";
  ctx.fillRect(0, 0, vue.largeur, vue.hauteur);
  const fondu = fond.dessiner(ctx, vue, densite) | commencerImage();

  const poses = partie.poses(), temps = enFilm ? partie.film.t : 0, ouvrages = partie.ouvrages(), horloge = maintenant / 1000;
  dessinerOuvrages(ctx, vue, ouvrages, partie.camp, { temps: horloge, tout: Boolean(partie.etat.fin) });
  const montrees = poses.filter((u) => partie.visible(u));
  dessinerMorts(ctx, vue, partie.morts, Infinity);
  if (partie.film) dessinerMorts(ctx, vue, partie.film.morts, enFilm ? temps : Infinity);
  const camps = Object.entries(partie.camps());
  for (const [c, k] of camps) dessinerCamp(ctx, vue, k, c, nationDe(partie, c), { prise: k.prise, pris: k.pris, temps: maintenant / 1000 });
  if (enFilm) for (const u of montrees) dessinerPoussiere(ctx, vue, u, temps);
  // Les fuyards d'abord : ils passent sous ceux qui tiennent.
  // Qui tire en ce moment ? On le voit au geste des hommes.
  const tireurs = enFilm ? new Set(partie.film.lancers.filter((l) => l.t <= temps + 2 && l.t > temps - 3).map((l) => l.de)) : null;
  for (const u of [...montrees].sort((a, b) => b.fuite - a.fuite)) { u.tire = tireurs?.has(u.id); ctx.globalAlpha = u.rapporte ? 0.62 : 1; dessinerUnite(ctx, vue, u, temps, densite); }
  ctx.globalAlpha = 1;

  dessinerOuvrages(ctx, vue, ouvrages, partie.camp, { dessus: true, temps: horloge, changer: redessiner });
  if ((partie.etat.brouillard && !partie.spectateur) || touches.has("v")) dessinerOmbre();
  for (const [c, k] of camps) nommerCamp(ctx, vue, k, c, { prise: k.prise, pris: k.pris, mien: c === partie.camp, nom: c === partie.camp && !partie.spectateur ? "Ton camp" : `Camp d'${noms[c]}` });
  if (partie.phase === "deploiement") dessinerZone();
  if (partie.phase === "plan" && !partie.etat.fin) {
    for (const u of poses) {
      if (!partie.mienne(u) || u.fuite || u.perdue) continue;
      const o = partie.ordreDe(u), projection = partie.projection(u);
      if (o && (projection || o.type === "tenir")) dessinerOrdre(ctx, vue, u, o, projection, partie.selection.has(u.id), partie.selection.size > 0);
    }
  }
  if (partie.phase === "plan" && !partie.etat.fin) dessinerRoutes(ctx, vue, partie);
  if (!enFilm) for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  if (enFilm) dessinerCavaliers(ctx, vue, partie.film.messages, poses, temps, partie.rythme);
  if (enFilm) { dessinerLancers(ctx, vue, partie.film.lancers, montrees, temps); dessinerTirs(ctx, vue, partie.film.lancers, ouvrages, poses, temps); }
  const vivant = dessinerCiel(ctx, vue, partie.etat.meteo?.cle, horloge, { calme });

  const apercu = commandes.apercu, survolee = apercu?.sur?.id;
  const places = (commandes.enseignes = placerEnseignes(vue, montrees, commandes.enseignes));
  for (const u of [...montrees].sort((a, b) => (a.id === survolee) - (b.id === survolee))) {
    const mienne = partie.mienne(u);
    if (reglages.enseignes === "cachees" && u.id !== survolee && !partie.selection.has(u.id)) continue;
    dessinerEnseigne(ctx, vue, u, places.get(u.id), {
      discrete: reglages.enseignes !== "pleines",
      choisie: partie.selection.has(u.id) && !enFilm, survolee: u.id === survolee, nom: u.id === survolee ? `${u.nom}${u.rapporte ? `, il y a ${u.rapporte} s` : ""}` : null, pale: Boolean(u.rapporte),
      // Le courage de l'ennemi ne se lit que sur ses rangs, sauf en facile.
      etat: !partie.realiste && (mienne || partie.spectateur || !partie.etat.brouillard), temps: enFilm ? temps : null,
    });
  }
  if (enFilm) { dessinerSignes(ctx, vue, partie.film.nouvelles, temps, partie.rythme, partie.camp); sonoriser(poses, temps); }
  if (partie.ecole?.partie) { partie.anecdote = null; partie.ecole.mettreAJour(); dessinerMontres(ctx, vue, partie.montres, places, maintenant); }
  commandes.dessiner(ctx);
  bulle(apercu);
  mettreAJour(partie, noms, poses, { vue, sons, centrer });
  mettreAJourRegard(partie, noms);
  return bouge || fondu || vivant || (enFilm && !partie.pause) || (Boolean(partie.montres) && !calme);
}

let demo = null, paire = false;
/** Derrière le premier écran, une vraie bataille. Les autres pages du menu couvrent toute la carte. */
function dessinerDemo(dt, maintenant) {
  if (pageDuMenu() !== "titre" || !$("prologue").hidden || document.hidden || innerWidth < 1000) return false;
  // Trente images par seconde suffisent ici : l'ordinateur respire.
  paire = !paire;
  if (paire && demo?.partie && !calme) { avantDemo += dt; return true; }
  demo ??= new Demo(relief, redessiner);
  const panneau = $("panneau").offsetWidth, vit = demo.avancer(calme ? 0 : dt + avantDemo, vue, panneau, innerHeight * 0.3);
  avantDemo = 0;
  ctx.setTransform(densite, 0, 0, densite, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = "#17100d"; ctx.fillRect(0, 0, vue.largeur, vue.hauteur);
  const fondu = fond.dessiner(ctx, vue, densite) | commencerImage(), p = demo.partie;
  if (!p) return Boolean(fondu);
  const t = p.film.t, poses = p.poses();
  dessinerMorts(ctx, vue, p.morts, Infinity); dessinerMorts(ctx, vue, p.film.morts, t);
  for (const [c, k] of Object.entries(p.camps())) dessinerCamp(ctx, vue, k, c, nationDe(p, c), { prise: k.prise, pris: k.pris, temps: maintenant / 1000 });
  for (const u of poses) dessinerPoussiere(ctx, vue, u, t);
  const tireurs = new Set(p.film.lancers.filter((l) => l.t <= t + 2 && l.t > t - 3).map((l) => l.de));
  for (const u of [...poses].sort((a, b) => b.fuite - a.fuite)) { u.tire = tireurs.has(u.id); dessinerUnite(ctx, vue, u, t, densite); }
  dessinerLancers(ctx, vue, p.film.lancers, poses, t);
  const places = (demo.enseignes = placerEnseignes(vue, poses, demo.enseignes ?? new Map()));
  for (const u of poses) dessinerEnseigne(ctx, vue, u, places.get(u.id), { choisie: false, survolee: false, nom: null, etat: true, temps: t, discrete: false });
  dessinerSignes(ctx, vue, p.film.nouvelles, t, p.rythme, "io", panneau);
  if ($("demo").textContent !== demo.titre) $("demo").textContent = demo.titre;
  return (vit && !calme) || Boolean(fondu);
}
let avantDemo = 0;

/** L'ombre recouvre ce qu'aucune de mes troupes ne voit. */
function dessinerOmbre() {
  const o = partie.ombre();
  if (voile?.source !== o) {
    const t = new OffscreenCanvas(o.cols, o.rangs), c = t.getContext("2d"), image = c.createImageData(o.cols, o.rangs);
    // Dans la brume, ce qu'on ne voit pas est blanc ; ailleurs, c'est l'ombre.
    const [rouge, vert, bleu, cache] = Math.min(relief.brume ?? Infinity, porteeVue(partie.etat)) < 330 ? [214, 218, 210, 205] : [24, 19, 30, 150];
    for (let i = 0; i < o.vu.length; i++) { image.data[i * 4] = rouge; image.data[i * 4 + 1] = vert; image.data[i * 4 + 2] = bleu; image.data[i * 4 + 3] = o.vu[i] ? 0 : cache; }
    c.putImageData(image, 0, 0);
    // Un léger flou : le regard des hommes n'a pas de bord en escalier.
    const flou = new OffscreenCanvas(o.cols, o.rangs), f = flou.getContext("2d");
    f.filter = "blur(0.9px)";
    f.drawImage(t, 0, 0);
    voile = { source: o, toile: flou };
  }
  ctx.save();
  vue.enMetres(ctx);
  ctx.beginPath(); ctx.rect(8, 8, relief.largeur - 16, relief.hauteur - 16); ctx.clip();
  ctx.drawImage(voile.toile, 0, 0, o.cols * o.pas, o.rangs * o.pas);
  ctx.restore();
}

/** La limite du déploiement, tracée sur le sol. */
function dessinerZone() {
  const [x0, y0, x1, y1] = partie.zone;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (const [i, p] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].entries()) { const q = vue.versEcran(...p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }
  ctx.closePath();
  for (const [couleur, l] of [["rgba(23,16,13,.8)", 6], ["#fff4d6", 2.6]]) { ctx.strokeStyle = couleur; ctx.lineWidth = l; ctx.setLineDash([14, 9]); ctx.stroke(); }
  ctx.restore();
}

/** Près du pointeur : ce que ferait un clic, et la nature du sol. */
function bulle(apercu) {
  const b = $("bulle");
  let texte = apercu?.texte ?? "";
  if (apercu?.sol) {
    const [x, y] = vue.versCarte(...commandes.souris);
    const dedans = x > 12 && y > 12 && x < relief.largeur - 12 && y < relief.hauteur - 12;
    texte = dedans ? [texte, decrireSol(relief, x, y)].filter(Boolean).join("\n") : "";
  }
  b.hidden = !texte;
  if (!texte) return;
  if (b.textContent !== texte) b.textContent = texte;
  b.style.setProperty("--couleur-ordre", apercu.couleur ?? "#d9c39a");
  const [sx, sy] = commandes.souris;
  const x = sx + 22 + b.offsetWidth > vue.largeur ? sx - 18 - b.offsetWidth : sx + 22, y = Math.min(sy + 20, vue.hauteur - b.offsetHeight - 6);
  b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

/** Ce qu'on entend d'un point de la carte : plus fort au centre du regard, plus faible au loin. */
function ecoute(x, y) {
  const [ex, ey] = vue.versEcran(x, y);
  const pan = (ex - vue.largeur / 2) / (vue.largeur / 2), haut = (ey - vue.hauteur / 2) / (vue.hauteur / 2);
  return { pan: pan * 0.8, force: 1 / (1 + 0.9 * (pan * pan + haut * haut)) };
}
const presence = () => Math.max(0, Math.min(1, (vue.zoom - 0.7) / 2.1));

/** On n'entend que ce qu'on voit. */
function sonoriser(poses, t) {
  if (partie.pause) { sons.ambiance({ pres: presence() }); dernierT = t; return; }
  const n = { marche: 0, course: 0, galop: 0, melee: 0, rumeur: 0, massacre: 0 }, cote = {};
  const ajouter = (nom, v, { pan, force }) => { n[nom] += v * force; cote[nom] = (cote[nom] ?? 0) + v * force * pan; };
  for (const u of poses) {
    if (u.perdue || !partie.visible(u)) continue;
    const e = ecoute(u.x, u.y);
    if (u.engage) ajouter(u.engage.melee ? "melee" : "rumeur", 0.13, e);
    else if (u.vitesse > 0.3) ajouter(u.type === "cavalerie" ? "galop" : u.vitesse > fiche(u).marche * 1.2 ? "course" : "marche", u.type === "cavalerie" ? 0.12 + 0.05 * u.vitesse : 0.09, e);
  }
  const passe = (e) => e.t > dernierT && e.t <= t;
  // Les tués des derniers instants : c'est eux qu'on entend, pas une ambiance au hasard.
  for (const m of partie.film.morts) {
    if (m.t <= t - 6 || m.t > t || !m.vu) continue;
    const e = ecoute(m.x, m.y);
    if (m.fuite) ajouter("massacre", 0.12, e);
    if (passe(m) && Math.random() < 0.5) sons.jouer("blesse", { pan: e.pan, force: e.force * (0.35 + 0.65 * presence()), dans: Math.random() * 0.4 });
  }
  const pans = Object.fromEntries(Object.entries(cote).map(([k, v]) => [k, v / n[k]]));
  sons.ambiance({ ...n, pans, pres: presence() });
  // Quand les lignes se touchent, les tambours prennent la place de la mélodie, plus bas que les cris.
  const bruit = n.melee + n.massacre + n.rumeur;
  if (bruit > 0.12) musique.jouer("combat", { niveau: 0.42 });
  if (t > dernierT && t - dernierT < 8) {
    const force = 0.55 + 0.45 * presence();
    for (const e of partie.film.nouvelles.filter(passe)) {
      const ou = ecoute(e.x, e.y);
      for (const [nom, dans] of sonsDe(e)) sons.jouer(nom, { pan: ou.pan, force: ou.force * force, dans });
      // Un coup de tambour prévient, plus discret que la bataille et jamais deux fois de suite.
      const alerte = alerteDe(e);
      crier(e);
      if (alerte) sons.jouer(alerte, { pan: ou.pan * 0.5, force: reglages.volumeAlertes });
    }
    for (const l of partie.film.lancers.filter(passe)) {
      const u = poses.find((v) => v.id === l.de);
      if (u && partie.visible(u)) { const ou = ecoute(u.x, u.y); sons.jouer(l.arme ?? "javelots", { pan: ou.pan, force: ou.force * force }); }
    }
  }
  dernierT = t;
}

/** Trois rythmes de tambour : ça va mal, ça va bien, à savoir. */
function alerteDe(e) {
  if (e.type === "choc" || e.type === "assaut") return null;
  if (e.type === "nouvelle") return "alerte-mal";
  if (e.type === "consigne" || e.type === "releve" || e.type === "javelots") return e.camp === partie.camp ? "alerte-info" : null;
  return BON.has(e.type) === (e.camp === partie.camp) ? "alerte-bien" : "alerte-mal";
}

/** Quel fait s'entend, et comment. */
function sonsDe(e) {
  const u = partie.unite(e.id), cavalier = u?.type === "cavalerie";
  switch (e.type) {
    case "assaut": return cavalier ? [["cheval", 0]] : [[`cri-${CRIS[u?.nation] ?? u?.nation ?? "grec"}`, 0]];
    case "choc": return [[cavalier ? "choc-cavalerie" : "choc", 0]];
    case "flanc": return [["choc", 0]];
    case "brisee": return [["choc-cavalerie", 0], ["cheval", 0.7]];
    case "fuite": return [["deroute", 0]];
    case "percee": return [["victoire", 0.8]];
    case "poche": return [["choc", 0], ["deroute", 0.5]];
    case "aneantie": return [["deroute", 0]];
    case "debacle": return [["deroute", 0], ["victoire", 1.1], ["deroute", 2.2]];
    case "rallie": return [["ordre", 0]];
    case "chefmort": return [["deroute", 0], [`cri-${CRIS[u?.nation] ?? u?.nation ?? "grec"}`, 0.9]];
    case "camp": return [["deroute", 0], ["victoire", 1.2]];
    case "breche": return [["choc-cavalerie", 0], ["choc", 0.35], ["victoire", 1.1]];
    case "ruine": return [["choc", 0], ["choc", 0.4]];
    case "piege": return [["blesse", 0], ["cheval", 0.3], ["blesse", 0.6]];
    case "moment": return [["victoire", 0], [`cri-${CRIS[nationDe(partie, e.camp)] ?? nationDe(partie, e.camp)}`, 0.7]];
    default: return [];
  }
}

function finDuFilm() {
  dernierT = 0;
  sons.ambiance({ pres: presence() });
  const { fin } = partie.etat, nation = nationDe(partie, partie.camp);
  if (partie.spectateur) return finDuTourObserve(fin, nation);
  if (!fin) { musique.jouer(nation); parler(situationsJumeaux(partie, aEcran), 700); surveiller(); return; }
  const gagne = fin.vainqueur === partie.camp;
  if (partie.finie) return;
  partie.finie = true;
  sons.jouer(gagne ? "victoire" : "deroute", { force: 0.9 });
  musique.jouer(gagne ? "victoire" : "defaite");
  clearTimeout(attenteParole);
  jumeaux.taire();
  // Un laurier par camp : une bataille gagnée des deux côtés est vraiment comprise.
  const cle = partie.bataille?.campagne ? null : partie.bataille?.cle;
  if (gagne && cle) regler({ lauriers: { ...reglages.lauriers, [cle]: [...new Set([...(reglages.lauriers[cle] ?? []), partie.cote])] } });
  const texte = apresBataille({ bataille: partie.bataille?.campagne ? null : partie.bataille?.cle, gagnant: !fin.vainqueur ? null : gagne ? partie.cote : 1 - partie.cote, gagne, joueur: noms[partie.camp] });
  enseigner(partie, gagne);
  $("fin").querySelector(".paroles").innerHTML = texte.map(([q, t]) => `<li class="${jumeaux.nommer(q) || "recit"}">${t}</li>`).join("");
}

/** En observateur, le tour suivant part tout seul, le temps de respirer. */
function finDuTourObserve(fin, nation) {
  if (!fin) { musique.jouer(nation); return enchainer(); }
  if (partie.finie) return;
  partie.finie = true;
  sons.jouer("victoire", { force: 0.9 }); musique.jouer("victoire");
  $("fin").querySelector(".paroles").innerHTML = "";
}
let suivant = 0;
function enchainer(delai = 1500) {
  clearTimeout(suivant);
  const p = partie;
  if (p.spectateur && p.auto && !accueil) suivant = setTimeout(() => { if (p === partie && p.auto && p.phase === "plan" && !p.etat.fin) lancer(); }, delai);
}

function centrer(x, y) { vue.x = x; vue.y = y; vue.zoom = Math.max(vue.zoom, 1.5); vue.limiter(); redessiner(); }

function dimensionner() {
  densite = Math.min(window.devicePixelRatio || 1, 2);
  if (!innerWidth || !innerHeight) return;
  toile.width = Math.round(innerWidth * densite);
  toile.height = Math.round(innerHeight * densite);
  vue.dimensionner(innerWidth, innerHeight);
  redessiner();
}

async function lancer() {
  if (partie.etat.fin || partie.phase === "film" || partie.enAttente) return;
  const jouee = partie;
  const deploiement = partie.phase === "deploiement";
  dernierT = 0;
  jumeaux.taire();
  ouvrirConsignes(false);
  redessiner(); // si Ia n'a pas fini, le bouton le dit
  if (!(await jouee.lancer()) || jouee !== partie) return;
  // Une phrase a pu commencer pendant qu'Ia finissait de réfléchir : le film ne doit pas la garder.
  clearTimeout(attenteParole); jumeaux.taire();
  if (deploiement) { partie.selection.clear(); if (partie.spectateur) enchainer(900); else parler([{ quand: "debut" }]); }
  sons.jouer("tour");
  surveiller();
  redessiner();
}

/** Change de champ de bataille. La promesse est tenue quand la carte est peinte. */
function dresser(carte) {
  if (carte.cle === relief.carte.cle && carte.graine === relief.carte.graine && fond.tailles) return Promise.resolve();
  // On laisse au navigateur le temps d'afficher l'écran d'attente avant le calcul.
  return new Promise((pret) => requestAnimationFrame(() => setTimeout(() => {
    relief = creerRelief(carte); effets = creerEffets(relief); vue.relief = relief; voile = null;
    quandPret = pret;
    fond.changer(relief, 0);
  }, 120)));
}

/** Montre les deux armées, en laissant libre la place des panneaux. */
function cadrer() {
  const l = partie.etat.unites, xs = l.map((u) => u.x), ys = l.map((u) => u.y);
  const x0 = Math.min(...xs) - 90, x1 = Math.max(...xs) + 90, y0 = Math.min(...ys) - 90, y1 = Math.max(...ys) + 110;
  const gauche = 310, droite = vue.largeur > 1300 ? 340 : 60, bas = 120;
  vue.angle = 0;
  vue.zoom = Math.min((vue.largeur - gauche - droite) / (x1 - x0), (vue.hauteur - bas) / (y1 - y0), 1.6);
  vue.borner();
  vue.x = (x0 + x1) / 2 - (gauche - droite) / 2 / vue.zoom; vue.y = (y0 + y1) / 2 + bas / 2 / vue.zoom;
  vue.limiter();
}

/** Le premier écran : qui sont ces deux-là ? */
function raconterOrigine() {
  regler({ origineVue: true });
  sons.demarrer(); musique.jouer("menu");
  jumeaux.commencer("Io");
  prologue({ titre: "Strategos Senki", texte: COMMENCEMENT, nommer: (q) => q, decor: "exil", bouton: "Prendre place", suite: redessiner, pied: `Leur vie est racontée dans ${versLeLivre(SITE, "Krieg Senki")}, les livres de Keogo.` });
}

function commencer(choix = choixDuJoueur()) {
  origineObservee = choix.origine ?? null;
  sons.demarrer();
  // Dans une vraie bataille, César est César des deux côtés de la table.
  const vraie = BATAILLES[choix.bataille];
  if (vraie) choix.generaux = Object.fromEntries([["io", choix.cote], ["ia", 1 - choix.cote]].map(([c, i]) => [c, generalNomme(vraie.camps[i].chef)]));
  if (choix.bataille === "ecole") return commencerEcole(choix);
  const b = BATAILLES[choix.bataille], carte = b ? CARTES[b.carte] : choix.carte, pret = dresser(carte);
  musique.jouer(b ? b.camps[choix.cote].nation : choix.mienne);
  jumeaux.commencer(choix.joueur, b ? choix.cote : null, choix.generaux);
  if (!reglages.jumeaux || options.has("bataille") || options.has("carte")) return pret.then(() => entrer(choix));
  prologue({
    titre: b ? b.nom : carte.nom, lieu: b ? b.date[0].toUpperCase() + b.date.slice(1) : carte.texte,
    texte: avantBataille({ bataille: choix.bataille, carte: carte.cle, mienne: choix.mienne, leur: choix.leur, joueur: choix.joueur }),
    decor: decorDe({ bataille: choix.bataille, nation: choix.mienne, meteo: choix.meteo }), nommer: (q) => jumeaux.nommer(q), pret, bouton: choix.place === "observateur" ? "Regarder la bataille" : "Entrer dans la bataille", suite: () => entrer(choix),
  });
}

/** Io contre Ia, l'un appris contre l'autre, sur un champ de bataille tiré au sort. */
function observerJumeaux({ generation }) {
  const carte = Math.random() < 0.3 ? carteAuHasard(1 + Math.floor(Math.random() * 99999)) : CARTES[LIBRES[Math.floor(Math.random() * LIBRES.length)]], io = armeeAuHasard(), ia = armeeAuHasard();
  commencer({ origine: "jumeaux", joueur: "Io", grade: 3, difficulte: "normal", force: "eleve", place: "observateur", generation: Number.isFinite(generation) ? generation : undefined, carte, mienne: io.split("/")[0], leur: ia.split("/")[0], armees: { io, ia }, generaux: {}, qualite: {} });
}
const armeeAuHasard = () => ARMEES[Math.floor(Math.random() * ARMEES.length)];
let origineObservee = null;

/** La première bataille : l'autre jumeau t'apprend les gestes, sur une plaine sans piège. */
function commencerEcole(choix) {
  const maitre = choix.joueur === "Io" ? "Ia" : "Io", carte = CARTES[ECOLE.carte], suite = () => {
    entrer({ ...choix, grade: ECOLE.grade });
    // Le panneau de la leçon couvre le haut de l'écran : on descend un peu les deux armées.
    vue.zoom *= 0.88; vue.y -= 62 / vue.zoom; vue.limiter();
    partie.anecdote = null;
    partie.ecole = new Ecole(partie, { maitre, finir: () => { regler({ ecole: true }); redessiner(); } });
    redessiner();
  };
  musique.jouer("grec");
  jumeaux.commencer(choix.joueur, null);
  const pret = dresser(carte);
  if (!reglages.jumeaux || options.has("bataille")) return pret.then(suite);
  prologue({ titre: ECOLE.nom, lieu: "Une plaine, neuf troupes, rien à perdre", texte: PREMIERE_LECON, decor: "phalange", nommer: (q) => jumeaux.nommer(q), pret, bouton: "Apprendre à commander", suite });
}

/** Une bataille de campagne : la même table, mais avec ton armée à toi, ses morts et ses vétérans. */
function livrerCampagne(b, { difficulte, force, general }) {
  const carte = CARTES[b.carte], pret = dresser(carte), choix = { joueur: "Io", grade: 3, difficulte, force, donnee: b, bataille: null, cote: 0, generaux: { io: general, ia: generalNomme(b.camps[1].chef) }, mienne: b.camps[0].nation, leur: b.camps[1].nation };
  $("campagne").hidden = true;
  musique.jouer(b.camps[0].nation);
  jumeaux.commencer("Io", null, choix.generaux);
  const parole = doctrineDe(general) && GENERAUX[general].paroles.debut;
  prologue({ titre: b.nom, lieu: b.date[0].toUpperCase() + b.date.slice(1), texte: [["", b.camps[0].defi || `${b.camps[1].nom}, ${b.camps[1].chef}.`], ...(parole ? [["", `${GENERAUX[general].nom} : « ${parole[Math.floor(Math.random() * parole.length)]} »`]] : [])], decor: b.decor, nommer: (q) => jumeaux.nommer(q), pret, bouton: "Entrer dans la bataille", suite: () => entrer(choix) });
}

function entrer(choix) {
  const { joueur } = choix, autre = joueur === "Io" ? "Ia" : "Io";
  noms = { io: joueur, ia: autre };
  choisirPalettes(joueur);
  partie.ia.arreter?.(); partie.conseiller?.arreter(); partie.autre?.arreter();
  arreterEcole();
  demo?.arreter(); demo = null;
  accueil = false;
  partie = commandes.partie = nouvellePartie(choix);
  commandes.enseignes = new Map();
  partie.anecdote = choisirAnecdote(["deploiement"], partie.armees, partie.anecdotesVues);
  construire(partie, noms, {
    choisir: (u, ajouter) => {
      if (partie.phase === "film") return centrer(partie.poses().find((p) => p.id === u.id).x, partie.poses().find((p) => p.id === u.id).y);
      if (!ajouter) partie.selection.clear();
      partie.selection.add(u.id);
      sons.jouer("choisir"); redessiner();
    },
    ordonner: (type) => { partie.choisirType(type); sons.jouer("choisir"); redessiner(); },
    montrer: montrerOrdre,
    centrer,
    consigner: () => { basculerConsignes(); redessiner(); },
    commander: () => { placerGeneral(); redessiner(); },
    conseiller: demanderConseil,
  });
  ouvrirConsignes(false);
  accueil = false;
  commandes.actif = true;
  document.body.classList.remove("accueil");
  eteindreMenu();
  $("poste").hidden = false;
  cadrer();
  if (options.has("test")) window.jeu = { get partie() { return partie; }, jumeaux, musique, vue, sons, fond, commandes, redessiner };
  redessiner();
  const chef = partie.etat.unites.find((u) => partie.mienne(u) && u.general);
  document.body.classList.toggle("spectateur", partie.spectateur); document.body.classList.toggle("realiste", partie.realiste);
  if (partie.spectateur) { lancer(); return; }
  if (choix.bataille !== "ecole") parler([{ quand: "deploiement", cible: aEcran(chef.x, chef.y) }], 2600);
}

/** Prépare la leçon dans un fil séparé. La brume se lève : la bataille est finie, on peut tout voir. */
function enseigner(p, gagne) {
  p.etat.brouillard = false; p.oublierVue();
  p.lecon = "attente";
  const recevoir = (l) => { p.lecon = l; redessiner(); };
  const sans = ({ relief: _, ...e }) => e, journal = p.journal.map((e) => ({ ...e, avant: sans(e.avant), apres: sans(e.apres) }));
  try {
    const fil = new Worker(new URL("./fil-lecon.js", import.meta.url), { type: "module" });
    fil.onmessage = ({ data }) => { fil.terminate(); recevoir(data); };
    fil.onerror = (e) => { console.warn("Leçon :", e.message); fil.terminate(); recevoir(preparerLecon(p.journal, p.camp, gagne)); };
    fil.postMessage({ carte: relief.carte, journal, camp: p.camp, gagne });
  } catch { recevoir(preparerLecon(p.journal, p.camp, gagne)); }
}

let attenteParole = 0, veille = 0;
const aEcran = (x, y) => vue.versEcran(x, y);
/** Laisse parler les jumeaux un peu plus tard, si rien n'a changé entre-temps. */
function parler(situations, delai = 500) {
  clearTimeout(attenteParole);
  const p = partie, phase = p.phase;
  attenteParole = setTimeout(() => {
    if (accueil || p !== partie || p.spectateur || partie.phase !== phase || partie.ecole?.partie) return;
    const g = jumeaux.motDuGeneral(situations);
    if (g) return jumeaux.dire(g);
    const d = jumeaux.choisir(situations);
    if (d) jumeaux.dire(d.texte, { main: d.main, cible: d.cible });
  }, delai);
}

/** En plein combat, une phrase courte, et jamais deux de suite. */
function crier(e) {
  if (partie.spectateur || partie.ecole?.partie || e.type !== "chefmort" && performance.now() - jumeaux.dernier < 14000) return;
  const mien = e.camp === partie.camp;
  const quand = { fuite: mien ? "mafuite" : "safuite", flanc: mien ? "monflanc" : "sonflanc", general: mien ? "mongeneral" : "songeneral", chefmort: mien ? "mamort" : "samort", camp: mien ? "moncamp" : "soncamp", choc: "choc", poche: mien ? "mapoche" : "sapoche", aneantie: mien ? "maperte" : "saperte" }[e.type];
  const d = quand && jumeaux.choisir([{ quand }], { film: true });
  if (d) jumeaux.dire(d.texte, { bref: true });
}

/** Le joueur ne fait plus rien depuis longtemps : l'autre s'impatiente, une seule fois. */
function surveiller() {
  clearTimeout(veille);
  if (!accueil && !partie.spectateur && partie.phase === "plan" && !partie.etat.fin) veille = setTimeout(() => parler([{ quand: "attente" }], 0), 75000);
}

/** La bataille est finie, ou abandonnée : la campagne reprend sa place. */
function revenirEnCampagne() {
  const p = partie, r = p.etat.fin ? resumer(p.etat, "io") : null;
  quitter("campagnes"); eteindreMenu();
  if (r) rapporter(r); else reprendre();
}

/** Retour au menu, sans recharger la page : la musique et les réglages restent. */
function quitter(page = "titre") {
  accueil = true; dernierT = 0;
  partie.ecole?.arreter(false);
  commandes.actif = false; commandes.touches.clear();
  sons.ambiance();
  clearTimeout(attenteParole); clearTimeout(veille); clearTimeout(suivant);
  jumeaux.taire();
  musique.jouer("menu");
  document.body.classList.add("accueil");
  $("poste").hidden = true;
  if ($("manuel").open) $("manuel").close();
  vue.angle = 0; vue.zoom = Math.max(1.25, vue.zoomMin * 1.3);
  fond.suivre(0);
  ouvrirPage(page);
  redessiner();
}

/** Sans troupe choisie, on en prend une : le bouton ne doit jamais sembler mort. */
function basculerConsignes() {
  if (partie.phase === "film") return;
  if (!partie.choisies.length) { const u = partie.etat.unites.find((v) => partie.mienne(v) && !v.fuite && !v.perdue); if (u) partie.selection.add(u.id); }
  ouvrirConsignes();
  sons.jouer("choisir");
}
/** Avant la bataille, le général rejoint la troupe choisie. */
function placerGeneral() {
  const [u] = partie.choisies;
  if (partie.phase !== "deploiement" || partie.choisies.length !== 1 || u.general) return;
  if (nommerGeneral(partie.etat, u)) sons.jouer("ordre");
}
/** « Que ferait Hannibal ? » Ton général remplit les ordres que tu n'as pas donnés. Tu gardes la main. */
async function demanderConseil() {
  const p = partie, cle = p.generaux.io;
  if (!cle || p.phase !== "plan" || p.etat.fin || p.conseil) return;
  p.conseil = "attente"; redessiner();
  p.conseiller ??= creerAdversaire({ carte: relief.carte, relief, effets, force: "rivale", camp: "io", doctrine: doctrineDe(cle) });
  const avis = await p.conseiller.penser(p.etat);
  if (p !== partie || p.phase !== "plan") { p.conseil = null; return; }
  let n = 0;
  for (const [id, ordre] of avis.ordres) { const u = p.unite(id); if (u && !u.fuite && !u.perdue && !p.brouillons.has(id) && ordre) { p.donner(u, ordre); n++; } }
  p.conseil = "donne";
  jumeaux.dire([["mongeneral", n ? `Mon plan : ${avis.plan?.nom ?? "tenir"}. Change ce que tu veux.` : "Tu as déjà tout ordonné. Je n'ai rien à ajouter."]]);
  sons.jouer("ordre"); redessiner();
}

function changerMusique() { regler({ musique: !reglages.musique }); musique.appliquer(); }
function changerEnseignes() { const l = ["pleines", "discretes", "cachees"]; regler({ enseignes: l[(l.indexOf(reglages.enseignes) + 1) % 3] }); }

function brancher() {
  commandes = new Commandes(toile, vue, partie, { changer: redessiner, signaler: (s) => sons.jouer(s) });
  commandes.actif = false;
  commandes.raccourci = (e) => {
    if (e.key === "Enter") lancer();
    else if (e.key === " ") partie.pause = !partie.pause;
    else if (e.key.toLowerCase() === "m") sons.basculer();
    else if (e.key.toLowerCase() === "b") changerMusique();
    else if (e.key.toLowerCase() === "f") changerEnseignes();
    else if (e.key.toLowerCase() === "g") placerGeneral();
    else if (e.key.toLowerCase() === "n") regler({ nouvelles: !reglages.nouvelles });
    else if (e.key.toLowerCase() === "t") plier(partie);
    else if (e.code === "Digit6" || e.code === "Numpad6") basculerConsignes();
    else return false;
    e.preventDefault();
    return true;
  };
  const clic = (id, faire) => $(id).addEventListener("click", (e) => { e.currentTarget.blur(); faire(e); redessiner(); });
  for (const [id, icone] of [["tourner-gauche", "gauche"], ["tourner-droite", "droite"], ["son", "son"]]) $(id).innerHTML = svgIcone(icone);
  clic("lancer", lancer);
  clic("revoir", () => { dernierT = 0; partie.revoir(); });
  clic("pause", () => { partie.pause = !partie.pause; });
  clic("vitesse", () => partie.accelerer());
  clic("passer", () => { partie.film.t = partie.dureeFilm; partie.pause = false; });
  clic("fermer-histoire", () => { partie.anecdote = null; });
  clic("tourner-gauche", () => vue.tourner(-Math.PI / 8));
  clic("tourner-droite", () => vue.tourner(Math.PI / 8));
  clic("boussole", () => vue.tourner(-vue.angle));
  clic("son", () => sons.basculer());
  clic("musique", changerMusique);
  clic("origine", raconterOrigine);
  toile.addEventListener("pointerdown", () => { jumeaux.retirer(); surveiller(); });
  clic("enseignes", changerEnseignes);
  clic("replier-nouvelles", () => regler({ nouvelles: !reglages.nouvelles }));
  clic("consignes", basculerConsignes);
  brancherRegard(() => partie, { choisir: () => sons.jouer("choisir"), changer: (auto) => { if (auto) enchainer(200); redessiner(); } });
  brancherEcoleJumeaux({ jouer: (n) => sons.jouer(n), regarder: observerJumeaux });
  brancherChantier(() => partie, () => { sons.jouer("choisir"); redessiner(); });
  brancherConsignes(() => partie, () => { sons.jouer("choisir"); redessiner(); });
  brancherCampagne({ son: (n) => sons.jouer(n), musique: (n) => musique.jouer(n), livrer: livrerCampagne, quitter: () => { fermerCampagne(); quitter("campagnes"); } });
  $("choix").addEventListener("click", (e) => { const b = e.target.closest("[data-campagne]"); if (!b) return;
    // Recommencer efface la partie en cours : on le demande deux fois.
    if ("neuve" in b.dataset && sauvegarde(b.dataset.campagne)?.fin === null && !b.dataset.sur) { b.dataset.sur = "oui"; b.textContent = "Effacer et recommencer ?"; return void sons.jouer("choisir"); }
    sons.demarrer(); sons.jouer("tour"); eteindreMenu(); ouvrirCampagne(b.dataset.campagne, { neuve: "neuve" in b.dataset, difficulte: reglages.visionCampagne, force: reglages.forceCampagne }); });
  clic("recommencer", () => partie.bataille?.campagne ? revenirEnCampagne() : quitter(origineObservee ? origineObservee : partie.ecole ? "titre" : partie.bataille ? "histoire" : "duel"));
  clic("quitter", () => (campagneOuverte() ? revenirEnCampagne() : quitter()));
  $("lecon").addEventListener("click", (e) => {
    const quoi = e.target.dataset.voir, l = partie.lecon;
    if (!quoi) return;
    const { film } = filmer(partie.journal, l, quoi === "essai");
    dernierT = 0;
    partie.projeterFilm(film, quoi === "essai" ? `Tour ${l.tour}, l'autre choix` : `Tour ${l.tour}, tel qu'il fut`);
    const u = l.unite && partie.journal[l.i].avant.unites.find((x) => x.id === l.unite);
    if (u) centrer(u.x, u.y);
    redessiner();
  });
  clic("aide", () => $("manuel").showModal());
  clic("apprendre", () => $("manuel").showModal());
  clic("fermer", () => $("manuel").close());
  $("moment").addEventListener("input", (e) => { partie.film.t = Number(e.target.value) * partie.dureeFilm * 0.999; dernierT = partie.film.t; partie.pause = true; redessiner(); });
  $("moment").addEventListener("change", (e) => e.target.blur());
  $("choix").addEventListener("pointerdown", () => sons.demarrer(), { once: true });
  addEventListener("pointerdown", () => musique.appliquer(), { once: true });
  $("choix").addEventListener("submit", (e) => { e.preventDefault(); commencer(); });
  addEventListener("resize", dimensionner);
  addEventListener("focus", redessiner);
  document.addEventListener("visibilitychange", () => { if (document.hidden) sons.ambiance(); else redessiner(); });
  // Si la carte graphique perd son contenu, on redemande la peinture.
  toile.addEventListener("contextrestored", () => { fond.demander(vue.angle); redessiner(); });
}

remplirManuel();
animerVisages();
sons.regler(reglages.volume);
brancherMenu({ jouer: (nom, plus) => sons.jouer(nom, plus), quand: () => { if (sons.volume !== reglages.volume) sons.regler(reglages.volume); musique.appliquer(); redessiner(); } });
brancher();
dimensionner();
vue.zoom = Math.max(1.25, vue.zoomMin * 1.3);
redessiner();
musique.jouer("menu");
if (!reglages.origineVue && !options.size) raconterOrigine();
// Raccourci d'essai : ?bataille=cannes&cote=1 ou ?carte=plaine&mienne=rome/consul&leur=carthage/zama
if (options.has("bataille") || options.has("carte")) {
  const commun = { joueur: options.get("joueur") ?? "Io", grade: Number(options.get("grade")) || 3, difficulte: options.get("vision") ?? "normal" };
  const mienne = options.get("mienne") ?? "grec", leur = options.get("leur") ?? "perse";
  commencer(options.has("bataille") ? { ...commun, bataille: options.get("bataille"), cote: Number(options.get("cote")) || 0 }
    : { ...commun, carte: CARTES[options.get("carte")] ?? CARTES.vallee, mienne: mienne.split("/")[0], leur: leur.split("/")[0], armees: { io: mienne, ia: leur }, meteo: options.get("meteo"), travail: Number(options.get("travail")) || 0 });
}
