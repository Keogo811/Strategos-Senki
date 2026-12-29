// L'état de l'interface : ce qui est sélectionné, les ordres en préparation, le film en cours.
import { jouerTour, projeter } from "../moteur/bataille.js";
import { creerEffets } from "../moteur/terrain.js";
import { ZONES } from "../moteur/armees.js";
import { angleCourt, borner } from "../moteur/geometrie.js";

export class Partie {
  constructor(etat, planifierIa, camp = "io") {
    this.planifierIa = planifierIa;
    this.etat = etat;
    this.effets = creerEffets(etat.relief);
    this.camp = camp;
    this.phase = "deploiement"; // puis "plan" et "film" à chaque tour
    this.type = "marcher";     // type d'ordre choisi en bas de l'écran
    this.selection = new Set();
    this.brouillons = new Map(); // ordres donnés pendant ce tour ; null = ordre effacé
    this.projections = new Map();
    this.film = null;
    this.rythme = 6;           // secondes de bataille par seconde réelle
    this.pause = false;
    this.morts = [];           // les corps des tours précédents
  }

  unite(id) { return this.etat.unites.find((u) => u.id === id); }
  mienne(u) { return u.camp === this.camp; }
  get choisies() { return this.etat.unites.filter((u) => this.selection.has(u.id) && !u.perdue); }

  ordreDe(u) { return this.brouillons.has(u.id) ? this.brouillons.get(u.id) : u.ordre; }

  donner(u, ordre) {
    if (this.phase === "deploiement") return this.placer(u, ordre);
    this.brouillons.set(u.id, ordre && { etape: 0, ...ordre });
    this.projections.delete(u.id);
  }

  /** Avant la bataille, un ordre place l'unité tout de suite, dans sa zone. */
  placer(u, ordre) {
    if (!ordre) return;
    const [min, max] = ZONES[this.camp];
    if (ordre.chemin) {
      const [x, y] = ordre.chemin[ordre.chemin.length - 1];
      const px = borner(x, min + 10, max - 10), py = borner(y, 40, this.etat.relief.hauteur - 40);
      if (Math.abs(this.etat.relief.distanceRiviere(px, py)) < 22) return;
      u.x = px; u.y = py;
    }
    if (ordre.cap != null) u.cap = ordre.cap;
  }

  /** Ce que voient mes hommes, en ce moment : une grille de 0 et de 1. */
  regard(pas = 16) {
    const { relief } = this.etat;
    const mes = this.poses().filter((u) => this.mienne(u) && !u.fuite && !u.perdue);
    const cols = Math.ceil(relief.largeur / pas), rangs = Math.ceil(relief.hauteur / pas);
    const vu = new Uint8Array(cols * rangs);
    for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * pas, y = (r + 0.5) * pas;
      vu[r * cols + c] = mes.some((u) => this.effets.voitPoint(u.x, u.y, x, y, u.type === "cavalerie" ? 2.4 : 1.7)) ? 1 : 0;
    }
    return { vu, cols, rangs, pas, visible: (v) => mes.some((u) => this.effets.voit(u, v)) };
  }

  effacer() { for (const u of this.choisies) this.donner(u, null); }

  /** Change le type des chemins déjà tracés, sans perdre le tracé. */
  choisirType(type) {
    this.type = type;
    for (const u of this.choisies) {
      const o = this.ordreDe(u);
      if (type === "tenir") this.donner(u, { type });
      else if (o && (o.chemin || o.cible != null) && o.type !== type) this.donner(u, { ...o, type });
    }
  }

  projection(u) {
    const o = this.ordreDe(u);
    if (!o || o.type === "tenir" || u.fuite || u.perdue || (u.engage && o.type !== "replier")) return null;
    if (!this.projections.has(u.id)) this.projections.set(u.id, projeter(this.etat, u, o));
    return this.projections.get(u.id);
  }

  lancer() {
    if (this.phase === "deploiement") { this.phase = "plan"; return; }
    if (this.phase !== "plan" || this.etat.fin) return;
    if (this.film) this.morts.push(...this.film.morts);
    // Ia décide sans voir les ordres d'Io : elle ne reçoit que l'état du terrain.
    const ordres = new Map([...this.planifierIa(this.etat), ...this.brouillons]);
    this.film = { ...jouerTour(this.etat, ordres), t: 0 };
    this.brouillons.clear();
    this.projections.clear();
    this.pause = false;
    this.phase = "film";
  }

  /** Avance le film. Renvoie vrai tant qu'il reste des images à montrer. */
  avancer(dtReel) {
    if (this.phase !== "film") return false;
    if (!this.pause) this.film.t += dtReel * this.rythme;
    if (this.film.t >= this.dureeFilm) this.phase = "plan";
    return true;
  }

  revoir() {
    if (this.phase !== "plan" || !this.film) return;
    this.film.t = 0;
    this.pause = false;
    this.phase = "film";
  }

  get dureeFilm() { return (this.film.images.length - 1) * this.film.pas; }

  /** Les unités telles qu'on doit les dessiner maintenant. */
  poses() {
    if (this.phase !== "film") return this.etat.unites;
    const k = Math.min(this.film.t / this.film.pas, this.film.images.length - 1.001);
    const i = Math.floor(k), f = k - i;
    const avant = this.film.images[i], apres = this.film.images[i + 1];
    return this.etat.unites.map((u, n) => {
      const a = avant[n], b = apres[n];
      const p = { ...u, ...a };
      p.x += (b.x - a.x) * f;
      p.y += (b.y - a.y) * f;
      const tour = angleCourt(b.cap - a.cap);
      // Un demi-tour est instantané : les hommes se retournent, la ligne ne tourne pas.
      p.cap = Math.abs(tour) > 2 ? a.cap : a.cap + tour * f;
      return p;
    });
  }
}
