import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { armeesEssai, ZONES } from "../moteur/armees.js";
import { planifierEssai } from "../ia/essai.js";
import { TYPES } from "../moteur/unites.js";
import { peindreRelief } from "./peinture.js";
import { Vue } from "./vue.js";
import { Partie } from "./partie.js";
import { Commandes } from "./commandes.js";
import { dessinerLancers, dessinerMorts, dessinerOrdre, dessinerPoussiere, dessinerSelection, dessinerUnite } from "./dessin-unites.js";

const $ = (id) => document.getElementById(id);
const toile = $("carte"), ctx = toile.getContext("2d");
let relief, image, vue, partie, commandes, demande = 0, avant = 0;

const NOMS_PENTE = [[0.04, "presque plat"], [0.1, "pente douce"], [0.2, "pente marquée"], [0.35, "pente raide"], [Infinity, "pente très raide"]];

function redessiner() { if (!demande) demande = requestAnimationFrame(dessiner); }

function dessiner(maintenant) {
  demande = 0;
  const dt = Math.min(0.1, (maintenant - avant) / 1000 || 0);
  avant = maintenant;
  const v = 420 * dt, t = commandes.touches;
  if (t.has("ArrowLeft")) vue.deplacer(v, 0);
  if (t.has("ArrowRight")) vue.deplacer(-v, 0);
  if (t.has("ArrowUp")) vue.deplacer(0, v);
  if (t.has("ArrowDown")) vue.deplacer(0, -v);
  const film = partie.avancer(dt);

  const r = toile.width / vue.largeur;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, vue.largeur, vue.hauteur);
  const [x, y] = vue.versEcran(0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, x, y, relief.largeur * vue.zoom, relief.hauteur * vue.zoom);

  const poses = partie.poses();
  const enFilm = partie.phase === "film", temps = enFilm ? partie.film.t : 0;
  dessinerMorts(ctx, vue, partie.morts, Infinity);
  if (partie.film) dessinerMorts(ctx, vue, partie.film.morts, enFilm ? temps : Infinity);
  if (enFilm) for (const u of poses) dessinerPoussiere(ctx, vue, u, temps);
  // Les fuyards d'abord : ils passent sous ceux qui tiennent.
  for (const u of [...poses].sort((a, b) => b.fuite - a.fuite)) dessinerUnite(ctx, vue, u, temps);
  if (enFilm) dessinerLancers(ctx, vue, partie.film.lancers, poses, temps);
  if (commandes.touches.has("v")) dessinerRegard();
  if (partie.phase === "deploiement") dessinerZone();
  if (partie.phase !== "film") {
    if (partie.phase === "plan") for (const u of poses) {
      const projection = !partie.etat.fin && partie.mienne(u) && partie.projection(u);
      if (projection) dessinerOrdre(ctx, vue, partie.ordreDe(u), projection, partie.selection.has(u.id));
    }
    for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  }
  commandes.dessiner(ctx);
  relever();
  interfaceAJour();
  if ((film && !partie.pause) || [...t].some((k) => k.startsWith("Arrow"))) redessiner(); else avant = 0;
}

/** Touche V : l'ombre couvre ce qu'aucune de mes troupes ne voit. */
function dessinerRegard() {
  const { vu, cols, rangs, pas } = partie.regard();
  const voile = document.createElement("canvas");
  voile.width = cols; voile.height = rangs;
  const c = voile.getContext("2d"), image = c.createImageData(cols, rangs);
  for (let i = 0; i < vu.length; i++) { image.data[i * 4] = 28; image.data[i * 4 + 1] = 20; image.data[i * 4 + 2] = 20; image.data[i * 4 + 3] = vu[i] ? 0 : 165; }
  c.putImageData(image, 0, 0);
  const [x, y] = vue.versEcran(0, 0);
  ctx.drawImage(voile, x, y, cols * pas * vue.zoom, rangs * pas * vue.zoom);
}

/** La limite du déploiement, tracée sur le sol. */
function dessinerZone() {
  const x = ZONES[partie.camp][1];
  ctx.save();
  ctx.strokeStyle = "#f4e6c4"; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.6; ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(...vue.versEcran(x, 18)); ctx.lineTo(...vue.versEcran(x, relief.hauteur - 18)); ctx.stroke();
  ctx.restore();
}

/** Sous la souris : altitude, pente, et une flèche vers le bas de la pente. */
function relever() {
  const s = commandes.souris;
  const point = s && !commandes.geste ? vue.versCarte(...s) : null;
  const dedans = point && point[0] > 12 && point[1] > 12 && point[0] < relief.largeur - 12 && point[1] < relief.hauteur - 12;
  $("releve").classList.toggle("visible", Boolean(dedans));
  if (!s) return;
  ctx.save();
  ctx.translate(...s);
  ctx.lineCap = ctx.lineJoin = "round";
  if (dedans) {
    const [x, y] = point, pente = relief.pente(x, y), eau = relief.dansEau(x, y);
    $("releve").querySelector(".altitude").textContent = `${Math.round(relief.altitude(x, y))} m`;
    $("releve").querySelector(".pente").textContent = eau ? (relief.gue(x, y) > 0.5 ? "un gué, on passe" : "la rivière, profonde")
      : relief.foret(x, y) > 0.5 ? `un bois, ${Math.round(pente * 100)} %`
      : `${NOMS_PENTE.find(([max]) => pente < max)[1]}, ${Math.round(pente * 100)} %`;
    if (!eau && pente >= 0.02) {
      const [gx, gy] = relief.gradient(x, y);
      ctx.save();
      ctx.rotate(Math.atan2(-gy, -gx));
      const l = 14 + Math.min(pente, 0.45) * 80;
      ctx.beginPath();
      ctx.moveTo(9, 0); ctx.lineTo(9 + l, 0);
      ctx.moveTo(4 + l, -4.5); ctx.lineTo(9 + l, 0); ctx.lineTo(4 + l, 4.5);
      ctx.strokeStyle = "rgba(28,18,12,.7)"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.7; ctx.stroke();
      ctx.restore();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(28,18,12,.75)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
}

/** L'état d'une troupe, dit comme un officier le dirait. */
function decrire(u) {
  const mot = (v, seuils) => seuils.find(([max]) => v <= max)[1];
  const l = [`${u.effectif} hommes sur ${u.initial}`];
  if (u.fuite) return `${l[0]}\nen fuite`;
  l.push(mot(u.cohesion, [[0.4, "rangs disloqués"], [0.75, "rangs flottants"], [1, "rangs en ordre"]]));
  l.push(mot(u.fatigue, [[0.15, "reposés"], [0.4, "essoufflés"], [0.7, "fatigués"], [1, "épuisés"]]));
  l.push(mot(u.moral, [[0.35, "prêts à fuir"], [0.6, "ébranlés"], [0.85, "inquiets"], [1, "résolus"]]));
  if (TYPES[u.type].javelots) l.push(u.javelots ? `${u.javelots} volées de javelots` : "plus de javelots");
  return l.join("\n");
}

/** La dernière nouvelle du combat, pendant quelques secondes. */
function annonce() {
  const { film } = partie;
  if (partie.phase !== "film") return "";
  const recents = film.evenements.filter((e) => film.t >= e.t && film.t < e.t + 14 && e.type !== "javelots");
  const e = recents[recents.length - 1];
  return e ? `${e.camp === partie.camp ? "Io" : "Ia"} : ${e.texte.charAt(0).toLowerCase()}${e.texte.slice(1)}` : "";
}

function interfaceAJour() {
  $("annonce").textContent = annonce();
  $("annonce").hidden = !$("annonce").textContent;
  const { fin } = partie.etat, montrerFin = Boolean(fin) && partie.phase === "plan";
  $("fin").hidden = !montrerFin;
  if (montrerFin) {
    const reste = (c) => partie.etat.unites.filter((u) => u.camp === c).reduce((s, u) => [s[0] + u.effectif, s[1] + u.initial], [0, 0]);
    const [io, io0] = reste("io"), [ia, ia0] = reste("ia");
    $("fin").querySelector("h2").textContent = fin.vainqueur === partie.camp ? "L'armée d'Ia s'est rompue" : fin.vainqueur ? "Ton armée s'est rompue" : "Les deux armées se sont rompues";
    $("fin").querySelector("p").textContent = `En ${fin.tour} tours, Io a perdu ${io0 - io} hommes sur ${io0}, et Ia ${ia0 - ia} sur ${ia0}.`;
  }
  const { phase, etat } = partie, plan = phase === "plan", film = phase === "film";
  for (const b of document.querySelectorAll("#ordres button")) {
    b.setAttribute("aria-pressed", String(b.dataset.type === partie.type));
  }
  $("ordres").hidden = !plan || montrerFin;
  $("lancer").hidden = film || montrerFin;
  $("lancer").textContent = plan ? `Lancer le tour ${etat.tour + 1}` : "Commencer la bataille";
  $("consigne").hidden = phase !== "deploiement";
  $("film").hidden = !film;
  $("revoir").hidden = !plan || !partie.film;
  if (film) {
    $("pause").textContent = partie.pause ? "Reprendre" : "Pause";
    $("vitesse").textContent = `Vitesse × ${partie.rythme}`;
    $("moment").value = partie.film.t / partie.dureeFilm;
  }
  const rapports = plan ? etat.rapports.filter((r) => r.camp === partie.camp) : [];
  $("rapport").hidden = !rapports.length;
  const texte = rapports.map((r) => r.texte).join("\n");
  if ($("rapport").dataset.texte !== texte) {
    $("rapport").dataset.texte = texte;
    $("rapport").querySelector("ul").replaceChildren(...rapports.map((r) => Object.assign(document.createElement("li"), { textContent: r.texte })));
  }
  const choisies = partie.choisies;
  $("unite").hidden = film || !choisies.length;
  if (choisies.length === 1) {
    $("unite").querySelector("b").textContent = choisies[0].nom;
    $("unite").querySelector("span").textContent = decrire(choisies[0]);
  } else if (choisies.length) {
    $("unite").querySelector("b").textContent = `${choisies.length} unités`;
    $("unite").querySelector("span").textContent = `${choisies.reduce((s, u) => s + u.effectif, 0)} hommes`;
  }
}

function dimensionner() {
  const r = Math.min(window.devicePixelRatio || 1, 2);
  toile.width = Math.round(innerWidth * r);
  toile.height = Math.round(innerHeight * r);
  vue.dimensionner(innerWidth, innerHeight);
  redessiner();
}

function demarrer() {
  const graine = Number.parseInt(new URLSearchParams(location.search).get("graine"), 10);
  relief = creerRelief(Number.isFinite(graine) ? { graine } : {});
  image = peindreRelief(relief);
  vue = new Vue(relief);
  // ?duree=180 essaie des tours plus longs, sans toucher au code.
  const duree = Number(new URLSearchParams(location.search).get("duree"));
  const etat = creerBataille({ relief, unites: armeesEssai(), graine: (Math.random() * 4294967296) >>> 0, ...(duree >= 20 && duree <= 600 && { dureeTour: duree }) });
  partie = new Partie(etat, (e) => planifierEssai(e, "ia"));
  commandes = new Commandes(toile, vue, partie, { changer: redessiner });
  const lancer = () => { partie.lancer(); redessiner(); };
  commandes.raccourci = (e) => {
    if (e.key === "Enter") lancer();
    else if (e.key === " ") partie.pause = !partie.pause;
    else return false;
    e.preventDefault();
    return true;
  };
  $("pause").addEventListener("click", (e) => { e.currentTarget.blur(); partie.pause = !partie.pause; redessiner(); });
  $("vitesse").addEventListener("click", (e) => {
    e.currentTarget.blur();
    partie.rythme = { 3: 6, 6: 12, 12: 24, 24: 3 }[partie.rythme];
    redessiner();
  });
  $("moment").addEventListener("input", (e) => { partie.film.t = Number(e.target.value) * partie.dureeFilm * 0.999; partie.pause = true; redessiner(); });
  $("moment").addEventListener("change", (e) => e.target.blur());
  $("passer").addEventListener("click", (e) => { e.currentTarget.blur(); partie.film.t = partie.dureeFilm; partie.pause = false; redessiner(); });
  $("recommencer").addEventListener("click", () => location.reload());
  $("revoir").addEventListener("click", (e) => { e.currentTarget.blur(); partie.revoir(); redessiner(); });
  $("lancer").addEventListener("click", (e) => { e.currentTarget.blur(); lancer(); });
  for (const b of document.querySelectorAll("#ordres button")) {
    b.addEventListener("click", () => { b.blur(); partie.choisirType(b.dataset.type); redessiner(); });
  }
  addEventListener("resize", dimensionner);
  dimensionner();
  // On commence cadré sur les deux armées plutôt que sur toute la carte.
  vue.zoomer(1.32);
  vue.x = 790; vue.y = 470; vue.limiter();
  if (new URLSearchParams(location.search).has("test")) window.jeu = { partie, vue, redessiner };
  $("attente").classList.add("parti");
}

// On laisse l'écran d'attente s'afficher avant le calcul, qui bloque la page.
requestAnimationFrame(() => setTimeout(() => {
  try { demarrer(); } catch (erreur) {
    console.error(erreur);
    $("attente").textContent = `La carte n'a pas pu être dressée : ${erreur.message}`;
  }
}, 0));
