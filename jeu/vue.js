// La fenêtre sur la carte : zoom et déplacement. Traduit écran <-> mètres.
export class Vue {
  constructor(relief) {
    this.relief = relief;
    this.x = relief.largeur / 2; // point de la carte au centre de l'écran
    this.y = relief.hauteur / 2;
    this.zoom = 1; // pixels d'écran par mètre
    this.largeur = 1;
    this.hauteur = 1;
  }

  get zoomMin() {
    return Math.min(this.largeur / this.relief.largeur, this.hauteur / this.relief.hauteur) * 0.96;
  }

  dimensionner(largeur, hauteur) {
    const toutVoir = this.largeur === 1 || this.zoom <= this.zoomMin * 1.001;
    this.largeur = largeur;
    this.hauteur = hauteur;
    if (toutVoir) this.zoom = this.zoomMin;
    this.limiter();
  }

  versCarte(ex, ey) {
    return [this.x + (ex - this.largeur / 2) / this.zoom, this.y + (ey - this.hauteur / 2) / this.zoom];
  }

  versEcran(x, y) {
    return [(x - this.x) * this.zoom + this.largeur / 2, (y - this.y) * this.zoom + this.hauteur / 2];
  }

  /** Zoome en gardant sous la souris le même point de la carte. */
  zoomer(facteur, ex = this.largeur / 2, ey = this.hauteur / 2) {
    const [x, y] = this.versCarte(ex, ey);
    this.zoom *= facteur;
    this.limiter();
    this.x = x - (ex - this.largeur / 2) / this.zoom;
    this.y = y - (ey - this.hauteur / 2) / this.zoom;
    this.limiter();
  }

  deplacer(dxEcran, dyEcran) {
    this.x -= dxEcran / this.zoom;
    this.y -= dyEcran / this.zoom;
    this.limiter();
  }

  limiter() {
    this.zoom = Math.max(this.zoomMin, Math.min(this.zoom, 5));
    const axe = (v, taille, ecran) => {
      const demi = ecran / this.zoom / 2;
      return demi * 2 >= taille ? taille / 2 : Math.max(demi, Math.min(v, taille - demi));
    };
    this.x = axe(this.x, this.relief.largeur, this.largeur);
    this.y = axe(this.y, this.relief.hauteur, this.hauteur);
  }
}
