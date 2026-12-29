import { creerRelief } from "../moteur/relief.js";
import { peindreRelief } from "./peinture.js";
import { Vue } from "./vue.js";

const toile = document.getElementById("carte");
const ctx = toile.getContext("2d");
const releve = document.getElementById("releve");
const attente = document.getElementById("attente");

let relief, image, vue, demande = 0;
let souris = null; // position à l'écran, ou null hors de la carte
let tire = null;   // dernier point pendant un déplacement de la carte
const touches = new Set();

const NOMS_PENTE = [[0.04, "presque plat"], [0.1, "pente douce"], [0.2, "pente marquée"], [0.35, "pente raide"], [Infinity, "pente très raide"]];

function redessiner() {
  if (!demande) demande = requestAnimationFrame(dessiner);
}

function dessiner() {
  demande = 0;
  const v = 7;
  if (touches.has("ArrowLeft")) vue.deplacer(v, 0);
  if (touches.has("ArrowRight")) vue.deplacer(-v, 0);
  if (touches.has("ArrowUp")) vue.deplacer(0, v);
  if (touches.has("ArrowDown")) vue.deplacer(0, -v);
  if (touches.size) redessiner();

  const r = toile.width / vue.largeur;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, vue.largeur, vue.hauteur);
  const [x, y] = vue.versEcran(0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(image, x, y, relief.largeur * vue.zoom, relief.hauteur * vue.zoom);
  ctx.shadowColor = "transparent";
  relever();
}

/** Sous la souris : altitude, pente, et une flèche vers le bas de la pente. */
function relever() {
  const point = souris && !tire ? vue.versCarte(...souris) : null;
  const dedans = point && point[0] > 12 && point[1] > 12 && point[0] < relief.largeur - 12 && point[1] < relief.hauteur - 12;
  releve.classList.toggle("visible", Boolean(dedans));
  if (!dedans) return;

  const [x, y] = point;
  const pente = relief.pente(x, y);
  const eau = relief.dansEau(x, y);
  releve.querySelector(".altitude").textContent = `${Math.round(relief.altitude(x, y))} m`;
  releve.querySelector(".pente").textContent = eau ? "la rivière"
    : `${NOMS_PENTE.find(([max]) => pente < max)[1]}, ${Math.round(pente * 100)} %`;

  const [ex, ey] = souris;
  ctx.save();
  ctx.translate(ex, ey);
  ctx.lineCap = ctx.lineJoin = "round";
  if (!eau && pente >= 0.02) {
    const [gx, gy] = relief.gradient(x, y);
    ctx.rotate(Math.atan2(-gy, -gx));
    const longueur = 16 + Math.min(pente, 0.45) * 90;
    const fleche = () => {
      ctx.beginPath();
      ctx.moveTo(9, 0); ctx.lineTo(9 + longueur, 0);
      ctx.moveTo(3 + longueur, -5); ctx.lineTo(9 + longueur, 0); ctx.lineTo(3 + longueur, 5);
      ctx.stroke();
    };
    ctx.strokeStyle = "rgba(28,18,12,.75)"; ctx.lineWidth = 4.5; fleche();
    ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 2; fleche();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(28,18,12,.75)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
}

function dimensionner() {
  const r = Math.min(window.devicePixelRatio || 1, 2);
  toile.width = Math.round(innerWidth * r);
  toile.height = Math.round(innerHeight * r);
  vue.dimensionner(innerWidth, innerHeight);
  redessiner();
}

function brancherCommandes() {
  addEventListener("resize", dimensionner);
  toile.addEventListener("pointermove", (e) => {
    if (tire) vue.deplacer(e.clientX - tire[0], e.clientY - tire[1]), (tire = [e.clientX, e.clientY]);
    souris = [e.clientX, e.clientY];
    redessiner();
  });
  toile.addEventListener("pointerleave", () => { souris = null; redessiner(); });
  // Molette enfoncée pour déplacer : clics gauche et droit restent libres pour les ordres (arc 2).
  toile.addEventListener("pointerdown", (e) => {
    if (e.button !== 1) return;
    e.preventDefault();
    toile.setPointerCapture(e.pointerId);
    tire = [e.clientX, e.clientY];
    toile.classList.add("tire");
  });
  const lacher = () => { tire = null; toile.classList.remove("tire"); redessiner(); };
  toile.addEventListener("pointerup", lacher);
  toile.addEventListener("pointercancel", lacher);
  toile.addEventListener("contextmenu", (e) => e.preventDefault());
  toile.addEventListener("wheel", (e) => {
    e.preventDefault();
    const lignes = e.deltaMode === 1 ? 32 : 1;
    vue.zoomer(Math.exp(-Math.max(-240, Math.min(240, e.deltaY * lignes)) * 0.0014), e.clientX, e.clientY);
    redessiner();
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow")) { touches.add(e.key); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") vue.zoomer(1.2);
    else if (e.key === "-") vue.zoomer(1 / 1.2);
    else return;
    redessiner();
  });
  addEventListener("keyup", (e) => touches.delete(e.key));
  addEventListener("blur", () => touches.clear());
}

function demarrer() {
  const graine = Number.parseInt(new URLSearchParams(location.search).get("graine"), 10);
  relief = creerRelief(Number.isFinite(graine) ? { graine } : {});
  image = peindreRelief(relief);
  vue = new Vue(relief);
  brancherCommandes();
  dimensionner();
  attente.classList.add("parti");
}

// On laisse l'écran d'attente s'afficher avant le calcul, qui bloque la page.
requestAnimationFrame(() => setTimeout(() => {
  try { demarrer(); } catch (erreur) {
    console.error(erreur);
    attente.textContent = `La carte n'a pas pu être dressée : ${erreur.message}`;
  }
}, 0));
