// La fenêtre sur la carte : zoom, déplacement, rotation. Traduit écran <-> mètres.
export class Vue {
  constructor(relief) {
    this.relief = relief;
    this.x = relief.largeur / 2; // point de la carte au centre de l'écran
    this.y = relief.hauteur / 2;
    this.zoom = 1; // pixels d'écran par mètre
    this.angle = 0; // rotation de la carte, en radians
    this.largeur = 1;
    this.hauteur = 1;
  }

  /** Taille de la carte une fois tournée. */
  get emprise() {
    const c = Math.abs(Math.cos(this.angle)), s = Math.abs(Math.sin(this.angle));
    const { largeur: l, hauteur: h } = this.relief;
    return [c * l + s * h, s * l + c * h];
  }

  get zoomMin() {
    const [l, h] = this.emprise;
    return Math.min(this.largeur / l, this.hauteur / h) * 0.94;
  }

  dimensionner(largeur, hauteur) {
    // Une fenêtre réduite dans la barre des tâches mesure 0 : on l'ignore.
    if (!(largeur > 0 && hauteur > 0)) return;
    this.largeur = largeur;
    this.hauteur = hauteur;
    this.limiter();
  }

  versCarte(ex, ey) {
    const dx = (ex - this.largeur / 2) / this.zoom, dy = (ey - this.hauteur / 2) / this.zoom;
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    return [this.x + dx * c + dy * s, this.y - dx * s + dy * c];
  }

  versEcran(x, y) {
    const dx = (x - this.x) * this.zoom, dy = (y - this.y) * this.zoom;
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    return [dx * c - dy * s + this.largeur / 2, dx * s + dy * c + this.hauteur / 2];
  }

  /** Place le contexte de dessin dans le repère de la carte, en mètres. */
  enMetres(ctx) {
    ctx.translate(this.largeur / 2, this.hauteur / 2);
    ctx.rotate(this.angle);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  /** Change la vue en gardant le même point de la carte sous (ex, ey). */
  autourDe(ex, ey, changer) {
    const [x, y] = this.versCarte(ex, ey);
    changer();
    this.borner();
    const [x2, y2] = this.versCarte(ex, ey);
    this.x += x - x2;
    this.y += y - y2;
    this.limiter();
  }

  zoomer(facteur, ex = this.largeur / 2, ey = this.hauteur / 2) {
    this.autourDe(ex, ey, () => { this.zoom *= facteur; });
  }

  tourner(radians, ex = this.largeur / 2, ey = this.hauteur / 2) {
    this.autourDe(ex, ey, () => { this.angle = Math.atan2(Math.sin(this.angle + radians), Math.cos(this.angle + radians)); });
  }

  deplacer(dxEcran, dyEcran) {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    this.x -= (dxEcran * c + dyEcran * s) / this.zoom;
    this.y -= (-dxEcran * s + dyEcran * c) / this.zoom;
    this.limiter();
  }

  borner() {
    if (!Number.isFinite(this.zoom)) this.zoom = this.zoomMin;
    this.zoom = Math.max(this.zoomMin, Math.min(this.zoom, 20));
  }

  limiter() {
    this.borner();
    const { largeur, hauteur } = this.relief;
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) { this.x = largeur / 2; this.y = hauteur / 2; }
    // Un quart d'écran de marge : on peut dégager un bord caché par l'interface, sans perdre la carte.
    const c = Math.abs(Math.cos(this.angle)), s = Math.abs(Math.sin(this.angle));
    const demiX = (c * this.largeur + s * this.hauteur) / this.zoom / 4, demiY = (s * this.largeur + c * this.hauteur) / this.zoom / 4;
    const axe = (v, taille, demi) => (demi * 2 >= taille ? taille / 2 : Math.max(demi, Math.min(v, taille - demi)));
    this.x = axe(this.x, largeur, demiX);
    this.y = axe(this.y, hauteur, demiY);
  }
}
