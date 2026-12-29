import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { armeesEssai, ZONES } from "../moteur/armees.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";
import { TYPES } from "../moteur/unites.js";
import { planifierEssai } from "../ia/essai.js";
import { Vue } from "./vue.js";
import { Fond } from "./fond.js";
import { Partie } from "./partie.js";
import { Commandes } from "./commandes.js";
import { Sons } from "./sons.js";
import { svgIcone } from "./icones.js";
import { remplirManuel } from "./manuel.js";
import { dessinerSignes } from "./signes.js";
import { construire, mettreAJour, montrerOrdre } from "./interface.js";
import { decrireSol, EVENEMENTS } from "./textes.js";
import {
  choisirPalettes, dessinerEnseigne, dessinerLancers, dessinerMorts, dessinerOrdre, dessinerPoussiere, dessinerSelection, dessinerUnite,
} from "./dessin-unites.js";

const $ = (id) => document.getElementById(id);
const toile = $("carte"), ctx = toile.getContext("2d");
const options = new URLSearchParams(location.search);
const graine = Number.parseInt(options.get("graine"), 10);
const sons = new Sons();
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

const relief = creerRelief(Number.isFinite(graine) ? { graine } : {});
const effets = creerEffets(relief);
const vue = new Vue(relief);
let noms = { io: "Io", ia: "Ia" }, demande = 0, avant = 0, densite = 1, accueil = true, dernierT = 0;
let partie = nouvellePartie("facile"), commandes = null, voile = null;

const fond = new Fond(relief, Number.isFinite(graine) ? graine : null, {
  pret: () => { if ($("jouer").disabled) { $("jouer").disabled = false; $("jouer").textContent = "Livrer bataille"; } redessiner(); },
});

function nouvellePartie(difficulte) {
  // ?duree=180 essaie des tours plus longs, sans toucher au code.
  const duree = Number(options.get("duree"));
  const etat = creerBataille({
    relief, unites: armeesEssai(), brouillard: difficulte !== "facile", graine: (Math.random() * 4294967296) >>> 0,
    ...(duree >= 20 && duree <= 600 && { dureeTour: duree }),
  });
  return new Partie(etat, (e) => planifierEssai(etatConnu(e, "ia", effets), "ia"));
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
  let bouge = false;
  if (accueil) {
    // Derrière le menu, la carte dérive lentement.
    if (!calme) { vue.x = 760 + Math.sin(maintenant / 21000) * 90; vue.y = 480 + Math.cos(maintenant / 26000) * 60; bouge = true; }
  } else {
    if (touches.has("ArrowLeft")) vue.deplacer(v, 0);
    if (touches.has("ArrowRight")) vue.deplacer(-v, 0);
    if (touches.has("ArrowUp")) vue.deplacer(0, v);
    if (touches.has("ArrowDown")) vue.deplacer(0, -v);
    if (touches.has("KeyQ")) vue.tourner(-1.1 * dt);
    if (touches.has("KeyE")) vue.tourner(1.1 * dt);
    bouge = [...touches].some((k) => /^(Arrow|Key)/.test(k));
    fond.suivre(vue.angle);
  }
  const enFilm = partie.avancer(dt) && partie.phase === "film";
  if (partie.film && !enFilm && dernierT) finDuFilm();

  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#17100d";
  ctx.fillRect(0, 0, vue.largeur, vue.hauteur);
  const fondu = fond.dessiner(ctx, vue, densite);

  const poses = partie.poses(), temps = enFilm ? partie.film.t : 0;
  const montrees = poses.filter((u) => accueil || partie.visible(u));
  dessinerMorts(ctx, vue, partie.morts, Infinity);
  if (partie.film) dessinerMorts(ctx, vue, partie.film.morts, enFilm ? temps : Infinity);
  if (enFilm) for (const u of montrees) dessinerPoussiere(ctx, vue, u, temps);
  // Les fuyards d'abord : ils passent sous ceux qui tiennent.
  for (const u of [...montrees].sort((a, b) => b.fuite - a.fuite)) dessinerUnite(ctx, vue, u, temps);
  if (accueil) return bouge || fondu;

  if (partie.etat.brouillard || touches.has("v")) dessinerOmbre();
  if (partie.phase === "deploiement") dessinerZone();
  if (partie.phase === "plan" && !partie.etat.fin) {
    for (const u of poses) {
      if (!partie.mienne(u) || u.fuite || u.perdue) continue;
      const o = partie.ordreDe(u), projection = partie.projection(u);
      if (o && (projection || o.type === "tenir")) dessinerOrdre(ctx, vue, u, o, projection, partie.selection.has(u.id));
    }
  }
  if (!enFilm) for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  if (enFilm) dessinerLancers(ctx, vue, partie.film.lancers, montrees, temps);

  const apercu = commandes.apercu, survolee = apercu?.sur?.id;
  for (const u of [...montrees].sort((a, b) => (a.id === survolee) - (b.id === survolee))) {
    const mienne = partie.mienne(u);
    dessinerEnseigne(ctx, vue, u, {
      choisie: partie.selection.has(u.id) && !enFilm, survolee: u.id === survolee, nom: u.id === survolee ? u.nom : null,
      // Le courage de l'ennemi ne se lit que sur ses rangs, sauf en facile.
      etat: mienne || !partie.etat.brouillard, temps: enFilm ? temps : null,
    });
  }
  if (enFilm) { dessinerSignes(ctx, vue, partie.film.nouvelles, temps, partie.rythme, partie.camp); sonoriser(dt, poses, temps); }
  commandes.dessiner(ctx);
  bulle(apercu);
  mettreAJour(partie, noms, poses, { vue, sons, centrer });
  return bouge || fondu || (enFilm && !partie.pause);
}

/** L'ombre recouvre ce qu'aucune de mes troupes ne voit. */
function dessinerOmbre() {
  const o = partie.ombre();
  if (voile?.source !== o) {
    const t = new OffscreenCanvas(o.cols, o.rangs), c = t.getContext("2d"), image = c.createImageData(o.cols, o.rangs);
    for (let i = 0; i < o.vu.length; i++) { image.data[i * 4] = 24; image.data[i * 4 + 1] = 19; image.data[i * 4 + 2] = 30; image.data[i * 4 + 3] = o.vu[i] ? 0 : 150; }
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
  const x = ZONES[partie.camp][1];
  ctx.save();
  for (const [couleur, l] of [["rgba(23,16,13,.8)", 6], ["#fff4d6", 2.6]]) {
    ctx.strokeStyle = couleur; ctx.lineWidth = l; ctx.setLineDash([14, 9]);
    ctx.beginPath(); ctx.moveTo(...vue.versEcran(x, 18)); ctx.lineTo(...vue.versEcran(x, relief.hauteur - 18)); ctx.stroke();
  }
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

/** On n'entend que ce qu'on voit. */
function sonoriser(dt, poses, t) {
  const pause = partie.pause;
  const n = { marche: 0, course: 0, chevaux: 0, melee: 0, fuite: 0 };
  if (!pause) for (const u of poses) {
    if (u.perdue || !partie.visible(u)) continue;
    if (u.engage?.melee) n.melee += 0.5;
    else if (u.fuite) n.fuite++;
    if (u.vitesse > 0.3) u.type === "cavalerie" ? n.chevaux++ : u.vitesse > TYPES[u.type].marche * 1.2 ? n.course++ : n.marche++;
  }
  sons.ambiance({ dt: pause ? 0 : dt, ...n });
  if (!pause && t > dernierT && t - dernierT < 6) {
    const passe = (e) => e.t > dernierT && e.t <= t;
    // Un seul son par sorte à la fois : dix fuites ensemble ne font pas dix trompes.
    for (const nom of new Set(partie.film.nouvelles.filter(passe).map((e) => EVENEMENTS[e.type]?.son).filter(Boolean))) sons.jouer(nom);
    if (partie.film.lancers.some((l) => passe(l) && poses.some((u) => u.id === l.de && partie.visible(u)))) sons.jouer("javelots");
  }
  dernierT = t;
}

function finDuFilm() {
  dernierT = 0;
  sons.ambiance({ dt: 0 });
  if (partie.etat.fin) sons.jouer(partie.etat.fin.vainqueur === partie.camp ? "victoire" : "defaite");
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

function lancer() {
  if (partie.etat.fin || partie.phase === "film") return;
  const deploiement = partie.phase === "deploiement";
  dernierT = 0;
  partie.lancer();
  if (deploiement) partie.selection.clear();
  sons.jouer(deploiement ? "rallie" : "tour");
  redessiner();
}

function commencer() {
  const choix = new FormData($("choix"));
  const joueur = choix.get("joueur"), autre = joueur === "Io" ? "Ia" : "Io";
  // Pour l'instant, ce choix ne change que le nom et la couleur.
  noms = { io: joueur, ia: autre };
  choisirPalettes(joueur);
  partie = commandes.partie = nouvellePartie(choix.get("difficulte"));
  construire(partie, noms, {
    choisir: (u, ajouter) => {
      if (partie.phase === "film") return centrer(partie.poses().find((p) => p.id === u.id).x, partie.poses().find((p) => p.id === u.id).y);
      if (!ajouter) partie.selection.clear();
      partie.selection.add(u.id);
      sons.jouer("choisir"); redessiner();
    },
    ordonner: (type) => { partie.choisirType(type); sons.jouer("clic"); redessiner(); },
    montrer: montrerOrdre,
    centrer,
  });
  accueil = false;
  commandes.actif = true;
  document.body.classList.remove("accueil");
  $("poste").hidden = false;
  vue.zoom = vue.largeur / 1240; vue.x = 730; vue.y = 485; vue.limiter();
  sons.jouer("rallie");
  if (options.has("test")) window.jeu = { get partie() { return partie; }, vue, sons, fond, commandes, redessiner };
  redessiner();
}

function brancher() {
  commandes = new Commandes(toile, vue, partie, { changer: redessiner, signaler: (s) => sons.jouer(s) });
  commandes.actif = false;
  commandes.raccourci = (e) => {
    if (e.key === "Enter") lancer();
    else if (e.key === " ") partie.pause = !partie.pause;
    else if (e.key.toLowerCase() === "m") sons.basculer();
    else return false;
    e.preventDefault();
    return true;
  };
  const clic = (id, faire) => $(id).addEventListener("click", (e) => { e.currentTarget.blur(); faire(e); redessiner(); });
  for (const [id, icone] of [["tourner-gauche", "gauche"], ["tourner-droite", "droite"], ["son", "son"]]) $(id).innerHTML = svgIcone(icone);
  clic("lancer", lancer);
  clic("revoir", () => { dernierT = 0; partie.revoir(); });
  clic("pause", () => { partie.pause = !partie.pause; });
  clic("vitesse", () => { partie.rythme = { 3: 6, 6: 12, 12: 24, 24: 3 }[partie.rythme]; });
  clic("passer", () => { partie.film.t = partie.dureeFilm; partie.pause = false; });
  clic("tourner-gauche", () => vue.tourner(-Math.PI / 8));
  clic("tourner-droite", () => vue.tourner(Math.PI / 8));
  clic("boussole", () => vue.tourner(-vue.angle));
  clic("son", () => sons.basculer());
  clic("recommencer", () => location.reload());
  clic("quitter", () => location.reload());
  clic("aide", () => $("manuel").showModal());
  clic("apprendre", () => $("manuel").showModal());
  clic("fermer", () => $("manuel").close());
  $("moment").addEventListener("input", (e) => { partie.film.t = Number(e.target.value) * partie.dureeFilm * 0.999; dernierT = partie.film.t; partie.pause = true; redessiner(); });
  $("moment").addEventListener("change", (e) => e.target.blur());
  $("volume").value = sons.volume;
  $("volume").addEventListener("input", (e) => sons.regler(Number(e.target.value)));
  $("volume").addEventListener("change", () => sons.jouer("choisir"));
  $("choix").addEventListener("submit", (e) => { e.preventDefault(); sons.demarrer(); commencer(); });
  addEventListener("resize", dimensionner);
  addEventListener("focus", redessiner);
  document.addEventListener("visibilitychange", () => { if (document.hidden) sons.ambiance({ dt: 0 }); else redessiner(); });
  // Si la carte graphique perd son contenu, on redemande la peinture.
  toile.addEventListener("contextrestored", () => { fond.demander(vue.angle); redessiner(); });
}

remplirManuel();
brancher();
dimensionner();
vue.zoom = Math.max(1.25, vue.zoomMin * 1.3);
redessiner();
