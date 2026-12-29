import { creerRelief } from "../moteur/relief.js";
import { creerBataille } from "../moteur/bataille.js";
import { creerUnite } from "../moteur/unites.js";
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
  if (partie.phase === "plan") {
    for (const u of poses) {
      const projection = partie.mienne(u) && partie.projection(u);
      if (projection) dessinerOrdre(ctx, vue, partie.ordreDe(u), projection, partie.selection.has(u.id));
    }
    for (const u of partie.choisies) dessinerSelection(ctx, vue, u);
  }
  commandes.dessiner(ctx);
  relever();
  interfaceAJour();
  if (film || t.size) redessiner(); else avant = 0;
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
  const plan = partie.phase === "plan";
  for (const b of document.querySelectorAll("#ordres button")) {
    b.setAttribute("aria-pressed", String(b.dataset.type === partie.type));
    b.disabled = !plan;
  }
  $("lancer").disabled = !plan;
  const choisies = partie.choisies;
  $("unite").hidden = !plan || !choisies.length;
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

function armeeEssai() {
  const l = [];
  for (let i = 0; i < 6; i++) l.push(creerUnite(`io-l${i + 1}`, "io", "lourde", 430, 205 + i * 66, 0));
  for (let i = 0; i < 3; i++) l.push(creerUnite(`io-v${i + 1}`, "io", "legere", 480, 240 + i * 130, 0));
  l.push(creerUnite("io-c1", "io", "cavalerie", 420, 125, 0), creerUnite("io-c2", "io", "cavalerie", 420, 610, 0));
  return l;
}

function demarrer() {
  const graine = Number.parseInt(new URLSearchParams(location.search).get("graine"), 10);
  relief = creerRelief(Number.isFinite(graine) ? { graine } : {});
  image = peindreRelief(relief);
  vue = new Vue(relief);
  partie = new Partie(creerBataille({ relief, unites: armeeEssai() }));
  commandes = new Commandes(toile, vue, partie, { changer: redessiner });
  const lancer = () => { partie.lancer(); redessiner(); };
  commandes.raccourci = (e) => { if (e.key !== "Enter") return false; e.preventDefault(); lancer(); return true; };
  $("lancer").addEventListener("click", (e) => { e.currentTarget.blur(); lancer(); });
  for (const b of document.querySelectorAll("#ordres button")) {
    b.addEventListener("click", () => { b.blur(); partie.choisirType(b.dataset.type); redessiner(); });
  }
  addEventListener("resize", dimensionner);
  dimensionner();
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
