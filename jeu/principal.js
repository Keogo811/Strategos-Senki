import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { NATIONS } from "../armees/index.js";
import { armees, ZONES } from "../moteur/armees.js";
import { creerEffets } from "../moteur/terrain.js";
import { etatConnu } from "../moteur/vision.js";
import { fiche } from "../moteur/unites.js";
import { planifierEssai } from "../ia/essai.js";
import { Vue } from "./vue.js";
import { Fond } from "./fond.js";
import { Partie } from "./partie.js";
import { Commandes } from "./commandes.js";
import { Sons } from "./sons.js";
import { svgIcone } from "./icones.js";
import { remplirManuel } from "./manuel.js";
import { dessinerSignes } from "./signes.js";
import { GRADES } from "../moteur/grades.js";
import { choisirAnecdote } from "./anecdotes.js";
import { brancherConsignes, ouvrirConsignes } from "./consignes.js";
import { regler, reglages } from "./reglages.js";
import { construire, mettreAJour, montrerOrdre } from "./interface.js";
import { BON, decrireSol } from "./textes.js";
import {
  choisirPalettes, dessinerEnseigne, dessinerLancers, dessinerMorts, dessinerOrdre, dessinerPoussiere, dessinerSelection, dessinerUnite, placerEnseignes,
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
let partie = nouvellePartie({ difficulte: "facile" }), commandes = null, voile = null;

const fond = new Fond(relief, Number.isFinite(graine) ? graine : null, {
  pret: () => { if ($("jouer").disabled) { $("jouer").disabled = false; $("jouer").textContent = "Livrer bataille"; } redessiner(); },
});

function nouvellePartie({ difficulte, grade = 4, mienne = "grec", leur = "grec" }) {
  // ?duree=180 essaie des tours plus longs, sans toucher au code.
  const duree = Number(options.get("duree"));
  const etat = creerBataille({
    relief, unites: armees({ io: mienne, ia: leur }), grade, brouillard: difficulte !== "facile", graine: (Math.random() * 4294967296) >>> 0,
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
    const appuie = (...noms) => noms.some((k) => touches.has(k)); // les flèches, ou ZQSD
    if (appuie("ArrowLeft", "KeyA")) vue.deplacer(v, 0);
    if (appuie("ArrowRight", "KeyD")) vue.deplacer(-v, 0);
    if (appuie("ArrowUp", "KeyW")) vue.deplacer(0, v);
    if (appuie("ArrowDown", "KeyS")) vue.deplacer(0, -v);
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
  // Qui tire en ce moment ? On le voit au geste des hommes.
  const tireurs = enFilm ? new Set(partie.film.lancers.filter((l) => l.t <= temps + 2 && l.t > temps - 3).map((l) => l.de)) : null;
  for (const u of [...montrees].sort((a, b) => b.fuite - a.fuite)) { u.tire = tireurs?.has(u.id); dessinerUnite(ctx, vue, u, temps, densite); }
  if (accueil) return bouge || fondu;

  if (partie.etat.brouillard || touches.has("v")) dessinerOmbre();
  if (partie.phase === "deploiement") dessinerZone();
  if (partie.phase === "plan" && !partie.etat.fin) {
    for (const u of poses) {
      if (!partie.mienne(u) || u.fuite || u.perdue) continue;
      const o = partie.ordreDe(u), projection = partie.projection(u);
      if (o && (projection || o.type === "tenir")) dessinerOrdre(ctx, vue, u, o, projection, partie.selection.has(u.id), partie.selection.size > 0);
    }
  }
  if (!enFilm) for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  if (enFilm) dessinerLancers(ctx, vue, partie.film.lancers, montrees, temps);

  const apercu = commandes.apercu, survolee = apercu?.sur?.id;
  const places = (commandes.enseignes = placerEnseignes(vue, montrees, commandes.enseignes));
  for (const u of [...montrees].sort((a, b) => (a.id === survolee) - (b.id === survolee))) {
    const mienne = partie.mienne(u);
    if (reglages.enseignes === "cachees" && u.id !== survolee && !partie.selection.has(u.id)) continue;
    dessinerEnseigne(ctx, vue, u, places.get(u.id), {
      discrete: reglages.enseignes !== "pleines",
      choisie: partie.selection.has(u.id) && !enFilm, survolee: u.id === survolee, nom: u.id === survolee ? u.nom : null,
      // Le courage de l'ennemi ne se lit que sur ses rangs, sauf en facile.
      etat: mienne || !partie.etat.brouillard, temps: enFilm ? temps : null,
    });
  }
  if (enFilm) { dessinerSignes(ctx, vue, partie.film.nouvelles, temps, partie.rythme, partie.camp); sonoriser(poses, temps); }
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
  if (t > dernierT && t - dernierT < 8) {
    const force = 0.55 + 0.45 * presence();
    for (const e of partie.film.nouvelles.filter(passe)) {
      const ou = ecoute(e.x, e.y);
      for (const [nom, dans] of sonsDe(e)) sons.jouer(nom, { pan: ou.pan, force: ou.force * force, dans });
      // Un coup de tambour prévient, plus discret que la bataille et jamais deux fois de suite.
      const alerte = alerteDe(e);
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
  if (e.type === "consigne" || e.type === "releve" || e.type === "javelots") return e.camp === partie.camp ? "alerte-info" : null;
  return BON.has(e.type) === (e.camp === partie.camp) ? "alerte-bien" : "alerte-mal";
}

/** Quel fait s'entend, et comment. */
function sonsDe(e) {
  const u = partie.unite(e.id), cavalier = u?.type === "cavalerie";
  switch (e.type) {
    case "assaut": return cavalier ? [["cheval", 0]] : [[`cri-${u?.nation ?? "grec"}`, 0]];
    case "choc": return [[cavalier ? "choc-cavalerie" : "choc", 0]];
    case "flanc": return [["choc", 0]];
    case "brisee": return [["choc-cavalerie", 0], ["cheval", 0.7]];
    case "fuite": return [["deroute", 0]];
    case "percee": return [["victoire", 0.8]];
    case "rallie": return [["ordre", 0]];
    default: return [];
  }
}

function finDuFilm() {
  dernierT = 0;
  sons.ambiance({ pres: presence() });
  if (partie.etat.fin?.vainqueur) sons.jouer(partie.etat.fin.vainqueur === partie.camp ? "victoire" : "deroute", { force: 0.9 });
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
  sons.jouer("tour");
  redessiner();
}

function commencer() {
  const choix = new FormData($("choix"));
  const joueur = choix.get("joueur"), autre = joueur === "Io" ? "Ia" : "Io";
  // Pour l'instant, ce choix ne change que le nom et la couleur.
  noms = { io: joueur, ia: autre };
  choisirPalettes(joueur);
  partie = commandes.partie = nouvellePartie({ difficulte: choix.get("difficulte"), grade: Number(choix.get("grade")), mienne: choix.get("mienne"), leur: choix.get("leur") });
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
  });
  ouvrirConsignes(false);
  accueil = false;
  commandes.actif = true;
  document.body.classList.remove("accueil");
  $("poste").hidden = false;
  vue.zoom = vue.largeur / 1290; vue.x = 685; vue.y = 485; vue.limiter();
  if (options.has("test")) window.jeu = { get partie() { return partie; }, vue, sons, fond, commandes, redessiner };
  redessiner();
}

/** Sans troupe choisie, on en prend une : le bouton ne doit jamais sembler mort. */
function basculerConsignes() {
  if (partie.phase === "film") return;
  if (!partie.choisies.length) { const u = partie.etat.unites.find((v) => partie.mienne(v) && !v.fuite && !v.perdue); if (u) partie.selection.add(u.id); }
  ouvrirConsignes();
  sons.jouer("choisir");
}
function changerEnseignes() { const l = ["pleines", "discretes", "cachees"]; regler({ enseignes: l[(l.indexOf(reglages.enseignes) + 1) % 3] }); }

function brancher() {
  commandes = new Commandes(toile, vue, partie, { changer: redessiner, signaler: (s) => sons.jouer(s) });
  commandes.actif = false;
  commandes.raccourci = (e) => {
    if (e.key === "Enter") lancer();
    else if (e.key === " ") partie.pause = !partie.pause;
    else if (e.key.toLowerCase() === "m") sons.basculer();
    else if (e.key.toLowerCase() === "f") changerEnseignes();
    else if (e.key.toLowerCase() === "n") regler({ nouvelles: !reglages.nouvelles });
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
  clic("enseignes", changerEnseignes);
  clic("replier-nouvelles", () => regler({ nouvelles: !reglages.nouvelles }));
  clic("consignes", basculerConsignes);
  brancherConsignes(() => partie, () => { sons.jouer("choisir"); redessiner(); });
  $("volume-alertes").value = reglages.volumeAlertes;
  $("volume-alertes").addEventListener("input", (e) => regler({ volumeAlertes: Number(e.target.value) }));
  $("volume-alertes").addEventListener("change", () => sons.jouer("alerte-mal", { force: reglages.volumeAlertes }));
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
  $("choix").addEventListener("pointerdown", () => sons.demarrer(), { once: true });
  $("choix").addEventListener("submit", (e) => { e.preventDefault(); sons.demarrer(); commencer(); });
  addEventListener("resize", dimensionner);
  addEventListener("focus", redessiner);
  document.addEventListener("visibilitychange", () => { if (document.hidden) sons.ambiance(); else redessiner(); });
  // Si la carte graphique perd son contenu, on redemande la peinture.
  toile.addEventListener("contextrestored", () => { fond.demander(vue.angle); redessiner(); });
}

const bouton = (nom, valeur, texte, coche) => `<label><input type="radio" name="${nom}" value="${valeur}"${coche ? " checked" : ""}><span>${texte}</span></label>`;

function remplirAccueil() {
  const cles = Object.keys(NATIONS);
  $("mon-armee").innerHTML = cles.map((n, i) => bouton("mienne", n, NATIONS[n].nom, i === 0)).join("");
  $("leur-armee").innerHTML = cles.map((n, i) => bouton("leur", n, NATIONS[n].nom, i === cles.length - 1)).join("");
  $("grades").innerHTML = GRADES.map((g) => bouton("grade", g.cle, "", g.cle === 3)).join("");
  raconterChoix();
}

/** Les grades portent le nom de l'armée choisie, et on dit ce que le choix change. */
function raconterChoix() {
  const choix = new FormData($("choix")), n = choix.get("mienne"), g = GRADES[Number(choix.get("grade")) - 1];
  document.querySelectorAll("#grades span").forEach((s, i) => { s.textContent = GRADES[i].noms[n]; });
  $("devise").textContent = `${NATIONS[n].epoque[0].toUpperCase()}${NATIONS[n].epoque.slice(1)} ${NATIONS[n].devise}`;
  const sens = g.sens[n];
  $("sens-grade").textContent = `${sens[0].toUpperCase()}${sens.slice(1)}. Tu peux changer tes ordres toutes les ${g.duree / 60} minutes de bataille.`;
}

remplirManuel();
remplirAccueil();
$("choix").addEventListener("change", raconterChoix);
brancher();
dimensionner();
vue.zoom = Math.max(1.25, vue.zoomMin * 1.3);
redessiner();
