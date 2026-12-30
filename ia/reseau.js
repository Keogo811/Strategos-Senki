// Les deux réseaux de neurones du jeu, sans aucune bibliothèque. Les poids viennent de entrainement/
// (Python, PyTorch) ; ici on ne fait que des multiplications et des additions.
//
// 1. Le coup d'œil (« qui va gagner ? ») : chaque troupe passe dans le même petit réseau, on additionne
//    les réponses par camp, puis on compare les deux sommes. Peu importe l'ordre ou le nombre des troupes.
// 2. L'instinct (« quel plan ? ») : la situation, et ce que le coup d'œil en a retenu ; un chiffre par plan. Io et Ia ont chacun
//    le leur, et il peut continuer d'apprendre dans le navigateur (voir ia/reves.js et jeu/fil-ecole.js).
import { lireEtat, lireSituation, N_TROUPE } from "./traits.js";

/** Des poids en texte : 16 bits par nombre, assez précis et deux fois plus léger. */
export function lirePoids(texte, echelle) {
  const brut = atob(texte), n = brut.length / 2, sortie = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = brut.charCodeAt(2 * i) | (brut.charCodeAt(2 * i + 1) << 8); sortie[i] = ((v > 32767 ? v - 65536 : v) / 32767) * echelle; }
  return sortie;
}
export function ecrirePoids(w) {
  let max = 1e-6;
  for (const v of w) max = Math.max(max, Math.abs(v));
  let s = "";
  for (const v of w) { const q = Math.round((v / max) * 32767) & 65535; s += String.fromCharCode(q & 255, q >> 8); }
  return { poids: btoa(s), echelle: max };
}

/** Une couche : sortie = poids × entrée + biais. `w` est rangé ligne par ligne, une ligne par neurone. */
export const couche = ({ entrees, sorties, poids, biais }) => ({
  entrees, sorties, w: poids instanceof Float32Array ? poids : lirePoids(poids.poids, poids.echelle), b: biais instanceof Float32Array ? biais : lirePoids(biais.poids, biais.echelle),
});
export function passer(c, x, depart = 0, relu = true) {
  const y = new Float32Array(c.sorties), { w, b, entrees } = c;
  for (let j = 0, k = 0; j < c.sorties; j++) {
    let s = b[j];
    for (let i = 0; i < entrees; i++, k++) s += w[k] * x[depart + i];
    y[j] = relu && s < 0 ? 0 : s;
  }
  return y;
}

/** Plus petit : il mise tout sur son plan préféré. Plus grand : il hésite. */
export const NETTETE = 0.03;
const court = (v) => Math.round(v * 1e4) / 1e4;

/** Tirer un plan au sort, selon ses chances. */
export const tirer = (p, hasard) => { let x = hasard(); for (let i = 0; i < p.length; i++) if ((x -= p[i]) <= 0) return i; return p.length - 1; };

export class CoupDoeil {
  constructor({ troupe, tete, note }) { this.troupe = troupe.map(couche); this.tete = tete.map(couche); this.note = note ?? null; }

  /** Le résumé d'un camp : la somme et le maximum de ce que le petit réseau dit de chaque troupe. */
  resumer(lignes) {
    const n = lignes.length / N_TROUPE, h = this.troupe[this.troupe.length - 1].sorties, r = new Float32Array(2 * h);
    for (let i = 0; i < n; i++) {
      let y = passer(this.troupe[0], lignes, i * N_TROUPE);
      for (const c of this.troupe.slice(1)) y = passer(c, y);
      for (let j = 0; j < h; j++) { r[j] += y[j] / 10; if (y[j] > r[h + j]) r[h + j] = y[j]; }
    }
    return r;
  }

  tetes(a, b, g) {
    let y = new Float32Array(a.length + b.length + g.length);
    y.set(a); y.set(b, a.length); y.set(g, a.length + b.length);
    this.tete.forEach((c, i) => { y = passer(c, y, 0, i < this.tete.length - 1); });
    return y[0];
  }

  /** La chance de gagner, de 0 à 1. Vue de l'autre côté, c'est toujours l'exact complément. */
  chance({ moi, lui, bataille }) {
    const a = this.resumer(moi), b = this.resumer(lui), g = bataille, renverse = Float32Array.of(g[2], g[3], g[0], g[1], g[4], -g[5], g[7], g[6]);
    return 1 / (1 + Math.exp(-(this.tetes(a, b, g) - this.tetes(b, a, renverse))));
  }
  juger(etat, camp) { return this.chance(lireEtat(etat, camp)); }
}

/** Ce que l'instinct regarde : la situation en 32 nombres, et les deux résumés du coup d'œil. */
export function lireEntree(etat, camp, oeil) {
  const e = lireEtat(etat, camp), morceaux = [lireSituation(etat, camp), oeil.resumer(e.moi), oeil.resumer(e.lui), e.bataille], x = new Float32Array(morceaux.reduce((s, m) => s + m.length, 0));
  let n = 0;
  for (const m of morceaux) { x.set(m, n); n += m.length; }
  return x;
}

export class Instinct {
  /** `norme` : la moyenne et l'écart de chaque nombre d'entrée, mesurés sur les leçons. `oeil` : le coup d'œil. */
  constructor({ couches, norme, plans, generation = 0, lecons = 0 }, oeil = null) {
    this.couches = couches.map(couche); this.plans = plans ?? this.couches[this.couches.length - 1].sorties; this.generation = generation; this.lecons = lecons; this.oeil = oeil;
    this.norme = { moyenne: Float32Array.from(norme.moyenne), ecart: Float32Array.from(norme.ecart) };
  }

  /** Les chances de chaque plan. `temperature` : 1 comme appris, plus haut il hésite, plus bas il s'entête. */
  chances(x, temperature = 1) {
    let y = Float32Array.from(x, (v, i) => (v - this.norme.moyenne[i]) / this.norme.ecart[i]);
    const passages = [y];
    this.couches.forEach((c, i) => { y = passer(c, y, 0, i < this.couches.length - 1); passages.push(y); });
    let max = -Infinity;
    for (const v of y) max = Math.max(max, v / temperature);
    const p = Float32Array.from(y, (v) => Math.exp(v / temperature - max)), s = p.reduce((a, v) => a + v, 0);
    for (let i = 0; i < p.length; i++) p[i] /= s;
    return { p, passages };
  }
  devant(etat, camp, temperature) { return this.chances(lireEntree(etat, camp, this.oeil), temperature).p; }

  /**
   * Apprendre des rêves : donner plus de chances aux plans mieux notés que les autres. C'est la descente de
   * gradient, écrite à la main. `lecons` : [{ x, notes }], une note par plan. `nettete` : comme dans generations.py.
   */
  apprendre(lecons, pas = 0.02, nettete = NETTETE) {
    const grads = this.couches.map((c) => ({ w: new Float32Array(c.w.length), b: new Float32Array(c.b.length) }));
    for (const { x, notes } of lecons) {
      const { p, passages } = this.chances(x);
      // Ce que chaque sortie aurait dû dire de plus, ou de moins : l'avantage du plan, corrigé de l'entropie.
      const gain = notes.map((v, i) => v - nettete * Math.log(p[i] + 1e-9)), attendu = gain.reduce((a, v, i) => a + v * p[i], 0);
      let erreur = Float32Array.from(p, (v, i) => (v * (gain[i] - attendu)) / nettete);
      for (let k = this.couches.length - 1; k >= 0; k--) {
        const c = this.couches[k], entree = passages[k], g = grads[k], amont = new Float32Array(c.entrees);
        for (let j = 0; j < c.sorties; j++) {
          // Un neurone éteint (relu) n'a rien dit : il n'apprend rien.
          const e = k < this.couches.length - 1 && passages[k + 1][j] <= 0 ? 0 : erreur[j];
          if (!e) continue;
          g.b[j] += e;
          for (let i = 0, q = j * c.entrees; i < c.entrees; i++, q++) { g.w[q] += e * entree[i]; amont[i] += e * c.w[q]; }
        }
        erreur = amont;
      }
    }
    const n = lecons.length || 1;
    this.couches.forEach((c, k) => { for (let i = 0; i < c.w.length; i++) c.w[i] += (pas * grads[k].w[i]) / n; for (let i = 0; i < c.b.length; i++) c.b[i] += (pas * grads[k].b[i]) / n; });
  }
  exporter() { return { norme: { moyenne: Array.from(this.norme.moyenne, court), ecart: Array.from(this.norme.ecart, court) }, couches: this.couches.map((c) => ({ entrees: c.entrees, sorties: c.sorties, poids: ecrirePoids(c.w), biais: ecrirePoids(c.b) })), plans: this.plans, generation: this.generation, lecons: this.lecons }; }
}
