// L'image de la carte : demandée à un fil séparé, refaite quand la vue a tourné.
import { FINESSE } from "./peinture.js";

export class Fond {
  constructor(relief, graine, { pret }) {
    Object.assign(this, { relief, graine, pret });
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
    this.fil.postMessage({ graine: this.graine, angle });
  }

  recevoir({ tailles, angle }) {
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
    ctx.restore();
    return fondu < 1;
  }
}
