// Le mode réaliste. Les règles de la bataille ne changent pas : c'est ce que tu en sais qui change.
// Autour de ton général, tu vois. Plus loin, tu apprends : un cavalier part, galope, arrive, et te dit
// où ils en étaient quand il les a quittés. Plus de barres, plus de chiffres exacts, plus de chances calculées.
import { Partie } from "./partie.js";
import { delaiOrdre } from "../moteur/grades.js";
import { generalDe } from "../moteur/general.js";
import { ennemisVisibles, grilleVisible } from "../moteur/vision.js";

/** Jusqu'où un homme à cheval suit des yeux ce que fait une troupe, en mètres. */
export const REGARD = 260;
const VIEUX = 12; // au-delà, on montre que la nouvelle a voyagé

export class PartieRealiste extends Partie {
  constructor(...a) { super(...a); this.retards = new Map(); this.avantRetards = new Map(); this.enRoute = []; this.filmAvant = null; }
  get realiste() { return true; }
  get chef() { const g = generalDe(this.etat, this.camp); return g && !g.perdue ? g : null; }

  /** De combien de secondes ce qu'on sait de chaque troupe est en retard, à la fin du tour. */
  mesurerRetards() {
    const g = this.chef, r = new Map(), loin = (u) => Math.hypot(u.x - g.x, u.y - g.y) > REGARD, deJour = (u) => g && !loin(u) && (u === g || this.effets.voit(g, u));
    const miennes = this.etat.unites.filter((u) => this.mienne(u) && !u.perdue);
    for (const u of miennes) r.set(u.id, deJour(u) ? 0 : Math.min(150, delaiOrdre({ ...this.etat, tour: 1 }, u)));
    for (const v of this.etat.unites) {
      if (this.mienne(v)) continue;
      const temoins = miennes.filter((u) => !u.fuite && this.effets.voit(u, v)).map((u) => r.get(u.id));
      r.set(v.id, deJour(v) ? 0 : temoins.length ? Math.min(...temoins) + 4 : this.retards.get(v.id) ?? 60);
    }
    return r;
  }
  retard(id) {
    const b = this.retards.get(id) ?? 0;
    if (this.phase !== "film" || this.film.titre) return b;
    const a = this.avantRetards.get(id) ?? b, f = Math.min(1, this.film.t / this.dureeFilm);
    return a + (b - a) * f;
  }

  async lancer() {
    const avant = this.film, phase = this.phase, fait = await super.lancer();
    if (!fait || phase === "deploiement") return fait;
    this.filmAvant = avant;
    this.avantRetards = this.retards; this.retards = this.mesurerRetards();
    // Une nouvelle n'existe pour toi que quand le cavalier est là. Les dernières arriveront au tour suivant.
    const T = this.dureeFilm, arrivees = this.film.evenements.filter((e) => !["consigne", "releve"].includes(e.type) || e.camp === this.camp)
      .filter((e) => e.camp === this.camp || ["camp", "moment"].includes(e.type) || (this.retards.get(e.id) ?? 99) < 90)
      .map((e) => ({ ...e, t: e.t + (["camp", "moment"].includes(e.type) ? 0 : Math.max(this.retards.get(e.id) ?? 0, 0)) }));
    this.film.nouvelles = [...this.enRoute.map((e) => ({ ...e, tard: true })), ...arrivees.filter((e) => e.t < T)].sort((a, b) => a.t - b.t);
    this.enRoute = arrivees.filter((e) => e.t >= T).map((e) => ({ ...e, t: e.t - T }));
    return fait;
  }

  /** On ne voit en direct que ce que voit le général. */
  vus() { return this.phase === "film" ? this.vusA(this.film.t) : (this.vusPlan ??= this.signales(this.etat.unites)); }
  vusA(t) {
    const k = Math.min(this.film.images.length - 1, Math.floor(t / 4) * Math.round(4 / this.film.pas));
    if (!this.film.vus.has(k)) this.film.vus.set(k, this.signales(this.imageComplete(k)));
    return this.film.vus.get(k);
  }
  signales(unites) { return ennemisVisibles(unites, this.camp, this.effets, this.etat.brouillard, this.etat.ouvrages); }
  ombre() {
    const k = this.phase === "film" ? Math.min(this.film.images.length - 1, Math.floor(this.film.t / 4) * Math.round(4 / this.film.pas)) : -1, garde = this.phase === "film" ? this.film.ombres : (this.ombres ??= new Map()), cle = this.phase === "film" ? k : `${this.etat.tour}|${this.phase}`;
    if (!garde.has(cle)) {
      const l = k >= 0 ? this.imageComplete(k) : this.etat.unites, g = l.find((u) => this.mienne(u) && u.general && !u.perdue), pres = g ? l.filter((u) => this.mienne(u) && Math.hypot(u.x - g.x, u.y - g.y) < REGARD) : [];
      if (this.phase === "deploiement") return grilleVisible(l, this.camp, this.effets, this.etat.relief, 20, this.etat.ouvrages);
      const o = grilleVisible(g ? [g] : [], this.camp, this.effets, this.etat.relief, 20, []);
      // Au-delà du regard, on devine ; au-delà des hommes qui l'entourent, on ne sait plus.
      for (let r = 0, i = 0; r < o.rangs; r++) for (let c = 0; c < o.cols; c++, i++) if (o.vu[i]) { const x = (c + 0.5) * o.pas, y = (r + 0.5) * o.pas; if (!g || (Math.hypot(x - g.x, y - g.y) > REGARD && !pres.some((u) => Math.hypot(x - u.x, y - u.y) < 90))) o.vu[i] = 0; }
      garde.set(cle, o);
    }
    return garde.get(cle);
  }

  /** Chaque troupe là où le dernier cavalier l'a laissée. */
  poses() {
    const { film } = this;
    if (!film || this.phase === "deploiement" || film.titre) return super.poses();
    const T = (film.images.length - 1) * film.pas, maintenant = this.phase === "film" ? film.t : T;
    return this.etat.unites.map((u, n) => {
      const lag = this.etat.fin && this.phase !== "film" ? 0 : this.retard(u.id), t = maintenant - lag, f = t < 0 && this.filmAvant && !this.filmAvant.titre ? this.filmAvant : film, s = t < 0 ? (f === film ? 0 : (f.images.length - 1) * f.pas + t) : t;
      const p = this.poseA(f, u, n, Math.max(0, s));
      if (lag > VIEUX) p.rapporte = Math.round(lag);
      if (lag && !this.mienne(u)) p.general = false; // de loin, un manteau ressemble à un autre
      return p;
    });
  }
}

/** Un messager ne compte pas : il estime. */
export function estimer(n) {
  if (n < 80) return "une poignée d'hommes";
  const pas = n < 500 ? 100 : n < 3000 ? 500 : n < 12000 ? 1000 : 5000;
  return `environ ${(Math.max(pas, Math.round(n / pas) * pas)).toLocaleString("fr-FR")} hommes`;
}
