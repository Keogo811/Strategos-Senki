import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { armeesEssai, ZONES } from "../moteur/armees.js";
import { planifierEssai } from "../ia/essai.js";
import { peindreRelief } from "./peinture.js";
import { Vue } from "./vue.js";
import { Partie } from "./partie.js";
import { Commandes } from "./commandes.js";
import { dessinerOrdre, dessinerSelection, dessinerUnite } from "./dessin-unites.js";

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
  const temps = partie.phase === "film" ? partie.film.t : 0;
  for (const u of poses) dessinerUnite(ctx, vue, u, temps);
  if (partie.phase === "deploiement") dessinerZone();
  if (partie.phase !== "film") {
    if (partie.phase === "plan") for (const u of poses) {
      const projection = partie.mienne(u) && partie.projection(u);
      if (projection) dessinerOrdre(ctx, vue, partie.ordreDe(u), projection, partie.selection.has(u.id));
    }
    for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  }
  commandes.dessiner(ctx);
  relever();
  interfaceAJour();
  if ((film && !partie.pause) || t.size) redessiner(); else avant = 0;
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
    $("releve").querySelector(".pente").textContent = eau ? "la rivière"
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

function interfaceAJour() {
  const { phase, etat } = partie, plan = phase === "plan", film = phase === "film";
  for (const b of document.querySelectorAll("#ordres button")) {
    b.setAttribute("aria-pressed", String(b.dataset.type === partie.type));
  }
  $("ordres").hidden = !plan;
  $("lancer").hidden = film;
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
    $("unite").querySelector("span").textContent = `${choisies[0].effectif} hommes`;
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
  const etat = creerBataille({ relief, unites: armeesEssai(), ...(duree >= 20 && duree <= 600 && { dureeTour: duree }) });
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
