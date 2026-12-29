// L'image de la carte : demandée à un fil séparé, refaite quand la vue a tourné.
import { hasardCase } from "../moteur/bruit.js";
import { FINESSE } from "./peinture.js";

const GRAIN = 16, COTE = 1024; // pixels par mètre, taille du carreau
/** Un carreau de sol vu de tout près, qui se répète sans couture : touffes, mottes, cailloux. */
function semer() {
  const image = new OffscreenCanvas(COTE, COTE), c = image.getContext("2d");
  const a = (i, k) => hasardCase(i, k, 4242), partout = (x, y, faire) => { for (const dx of [0, COTE, -COTE]) for (const dy of [0, COTE, -COTE]) if (x + dx > -60 && x + dx < COTE + 60 && y + dy > -60 && y + dy < COTE + 60) { c.save(); c.translate(x + dx, y + dy); faire(); c.restore(); } };
  for (let i = 0; i < 240; i++) partout(a(i, 1) * COTE, a(i, 2) * COTE, () => {
    const r = 10 + a(i, 3) * 34, g = c.createRadialGradient(0, 0, 0, 0, 0, r), sombre = a(i, 4) > 0.5;
    g.addColorStop(0, sombre ? "rgba(40,34,16,.16)" : "rgba(255,240,190,.13)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
  });
  c.lineCap = "round";
  for (let i = 0; i < 2300; i++) partout(a(i, 11) * COTE, a(i, 12) * COTE, () => {
    const brins = 2 + Math.floor(a(i, 13) * 4), h = 3.5 + a(i, 14) * 6.5;
    for (let b = 0; b < brins; b++) {
      const t = (b / Math.max(1, brins - 1) - 0.5) * 1.5 + (a(i * 7 + b, 15) - 0.5) * 0.5;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.sin(t) * h * 0.4, -h * 0.6, Math.sin(t) * h, -Math.cos(t) * h);
      c.strokeStyle = (i + b) % 3 ? "rgba(46,48,18,.42)" : "rgba(238,228,160,.36)"; c.lineWidth = 1.1; c.stroke();
    }
  });
  for (let i = 0; i < 190; i++) partout(a(i, 21) * COTE, a(i, 22) * COTE, () => {
    const r = 1.4 + a(i, 23) ** 3 * 5; c.rotate(a(i, 24) * 3);
    c.fillStyle = "rgba(20,14,8,.4)"; c.beginPath(); c.ellipse(1, 1.4, r * 1.2, r * 0.9, 0, 0, 7); c.fill();
    c.fillStyle = a(i, 25) > 0.5 ? "#a89a7c" : "#8f8468"; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * 0.8, 0, 0, 7); c.fill();
  });
  return image;
}


export class Fond {
  constructor(relief, { pret }) {
    Object.assign(this, { relief, pret });
    this.tailles = null;    // du plus fin au plus petit
    this.precedent = null;  // pour un fondu entre deux éclairages
    this.angle = 0;
    this.occupe = false;
    this.fil = new Worker(new URL("./fil-peinture.js", import.meta.url), { type: "module" });
    this.fil.onmessage = ({ data }) => this.recevoir(data);
    this.fil.onerror = (e) => { console.error("Peinture :", e.message); this.occupe = false; };
    this.demander(0);
  }

  demander(angle) {
    this.occupe = true;
    this.fil.postMessage({ carte: this.relief.carte, angle });
  }

  /** Change de champ de bataille. L'ancienne peinture s'efface tout de suite. */
  changer(relief, angle = 0) {
    this.relief = relief;
    for (const t of [this.tailles, this.precedent]) t?.forEach((i) => i.close());
    this.tailles = this.precedent = null;
    clearTimeout(this.attente);
    this.demander(angle);
  }

  recevoir({ tailles, angle, cle, graine }) {
    // Une peinture demandée pour la carte d'avant arrive trop tard : on la jette.
    if (cle !== this.relief.carte.cle || graine !== this.relief.carte.graine) { tailles.forEach((t) => t.close()); return; }
    this.precedent?.forEach((t) => t.close());
    this.precedent = this.tailles;
    this.tailles = tailles;
    this.angle = angle;
    this.depuis = performance.now();
    this.occupe = false;
    this.pret();
  }

  /** À appeler quand la vue bouge : repeint une fois la rotation finie. */
  suivre(angle) {
    clearTimeout(this.attente);
    const ecart = Math.abs(Math.atan2(Math.sin(angle - this.angle), Math.cos(angle - this.angle)));
    if (ecart < 0.3) return;
    this.attente = setTimeout(() => (this.occupe ? this.suivre(angle) : this.demander(angle)), 260);
  }

  /** Dessine la carte. Renvoie vrai si un fondu est en cours. */
  dessiner(ctx, vue, densite) {
    const { largeur: l, hauteur: h } = this.relief;
    ctx.save();
    vue.enMetres(ctx);
    // Un sol uni d'abord : si l'image manquait un instant, il resterait un terrain, pas du vide.
    ctx.fillStyle = "#6f7440";
    ctx.fillRect(14, 14, l - 28, h - 28);
    const echelle = (vue.zoom * densite) / FINESSE;
    const niveau = echelle < 0.3 ? 2 : echelle < 0.62 ? 1 : 0;
    const fondu = this.precedent ? Math.min(1, (performance.now() - this.depuis) / 450) : 1;
    const poser = (tailles, alpha) => {
      const image = tailles?.[niveau];
      if (!image?.width) return;
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, 0, 0, l, h);
    };
    if (fondu < 1) poser(this.precedent, 1);
    poser(this.tailles, fondu);
    // De près, l'image de la carte devient floue : on y sème de l'herbe, des mottes et des cailloux.
    const pres = Math.min(1, (vue.zoom - 1.8) / 3);
    if (pres > 0) {
      this.herbe ??= ctx.createPattern(semer(), "repeat");
      this.herbe.setTransform(new DOMMatrix().scale(1 / GRAIN));
      ctx.globalAlpha = 0.85 * pres; ctx.fillStyle = this.herbe;
      ctx.fillRect(14, 14, l - 28, h - 28);
    }
    ctx.restore();
    return fondu < 1;
  }
}
