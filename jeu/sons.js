// Le son de la bataille : de vrais enregistrements (voir sons/LICENCE.md), placés dans
// l'espace. On entend ce qui est près du regard ; de loin, une rumeur sourde.

const BOUCLES = { melee: 22, rumeur: 18, massacre: 16, galop: 12, marche: 14, course: 10, vent: 45 };
const MARGE = 0.5; // les boucles ont une marge de chaque côté, voir outils/fabriquer-sons.py
const MOMENTS = {
  "cri-grec": 1, "cri-rome": 1, "cri-perse": 1, "cri-carthage": 1, pierres: 2, victoire: 2, choc: 3, "choc-cavalerie": 2, javelots: 3, fleches: 3,
  deroute: 2, blesse: 8, cheval: 3, tour: 1, ordre: 1, choisir: 1, "alerte-mal": 1, "alerte-bien": 1, "alerte-info": 1,
};
/** Deux sons de la même sorte ne partent pas plus souvent que ça, en secondes. */
const REPOS = { "cri-grec": 2.5, "cri-rome": 2.5, "cri-perse": 2.5, "cri-carthage": 2.5, pierres: 0.7, victoire: 3, choc: 0.35, "choc-cavalerie": 0.8, javelots: 0.5, fleches: 0.6, deroute: 1.5, blesse: 0.12, cheval: 1.2, "alerte-mal": 3, "alerte-bien": 3, "alerte-info": 3 };

export class Sons {
  constructor() {
    this.ctx = null;
    this.muet = false;
    this.volume = 0.8;
    this.tampons = new Map();
    this.boucles = new Map();
    this.dernier = new Map();
    this.erreurs = [];
  }

  /** Les navigateurs n'autorisent le son qu'après un geste du joueur. */
  demarrer() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    if (!globalThis.AudioContext) return;
    const c = (this.ctx = new AudioContext());
    this.maitre = c.createGain();
    this.maitre.gain.value = this.volume;
    // Le limiteur évite la saturation quand tout arrive en même temps.
    const limite = c.createDynamicsCompressor();
    limite.threshold.value = -10; limite.ratio.value = 8; limite.attack.value = 0.004; limite.release.value = 0.25;
    this.maitre.connect(limite).connect(c.destination);
    // Le champ de bataille passe par un filtre : de loin, les aigus se perdent dans l'air.
    this.air = c.createBiquadFilter();
    this.air.type = "lowpass"; this.air.frequency.value = 9000; this.air.Q.value = 0.3;
    this.air.connect(this.maitre);
    this.chargement = Promise.all([
      ...Object.keys(BOUCLES).map((n) => this.charger(n).then((t) => t && this.poserBoucle(n, t))),
      ...Object.entries(MOMENTS).flatMap(([n, k]) => (k === 1 ? [this.charger(n)] : Array.from({ length: k }, (_, i) => this.charger(`${n}-${i + 1}`)))),
    ]);
  }

  async charger(nom) {
    try {
      const r = await fetch(new URL(`../sons/${nom}.mp3`, import.meta.url));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const t = await this.ctx.decodeAudioData(await r.arrayBuffer());
      this.tampons.set(nom, t);
      return t;
    } catch (e) {
      // Un son manquant ne doit pas arrêter la bataille, mais il ne doit pas passer inaperçu.
      this.erreurs.push(nom);
      console.warn(`Son absent : ${nom} (${e.message})`);
      return null;
    }
  }

  poserBoucle(nom, tampon) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = tampon; s.loop = true;
    s.loopStart = MARGE; s.loopEnd = Math.min(tampon.duration, MARGE + BOUCLES[nom]);
    g.gain.value = 0;
    const fond = nom === "vent";
    s.connect(g).connect(p);
    if (fond) {
      // Le vent se lève et retombe, sans revenir au même rythme. Pas d'oiseaux : à la longue, on n'entend qu'eux.
      const souffle = c.createGain();
      souffle.gain.value = 0.62;
      for (const [vitesse, ampleur] of [[0.041, 0.24], [0.107, 0.12]]) { const o = c.createOscillator(), k = c.createGain(); o.frequency.value = vitesse; k.gain.value = ampleur; o.connect(k).connect(souffle.gain); o.start(); }
      p.connect(souffle).connect(this.maitre);
    } else p.connect(this.air);
    s.start(0, MARGE + Math.random() * BOUCLES[nom] * 0.9);
    if (fond) g.gain.setTargetAtTime(0.7, c.currentTime, 1.5);
    this.boucles.set(nom, { gain: g.gain, pan: p.pan });
  }

  regler(volume) {
    this.volume = volume;
    this.appliquer();
  }
  basculer() { this.muet = !this.muet; this.appliquer(); }
  appliquer() { if (this.ctx) this.maitre.gain.setTargetAtTime(this.muet ? 0 : this.volume, this.ctx.currentTime, 0.05); }

  /**
   * Règle les boucles. Chaque valeur va de 0 à 1 environ : c'est la quantité entendue.
   * `pres` : 0 quand on regarde toute la carte, 1 au milieu des hommes.
   */
  ambiance({ marche = 0, course = 0, galop = 0, melee = 0, rumeur = 0, massacre = 0, pres = 0.5, pans = {} } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, recul = 0.45 + 0.55 * pres;
    const viser = (nom, v, vite = 0.35) => {
      const b = this.boucles.get(nom);
      if (!b) return;
      b.gain.setTargetAtTime(Math.min(1.1, v), t, vite);
      if (nom in pans) b.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, pans[nom])), t, 0.3);
    };
    viser("melee", Math.sqrt(melee) * recul, 0.3);
    viser("rumeur", Math.sqrt(rumeur) * recul * 0.9, 0.8);
    viser("massacre", Math.sqrt(massacre) * recul * 1.05, 0.25);
    viser("galop", Math.sqrt(galop) * recul, 0.3);
    viser("marche", Math.sqrt(marche) * recul * 0.8, 0.5);
    viser("course", Math.sqrt(course) * recul * 0.9, 0.3);
    const bruit = Math.min(1, melee + massacre + galop + course * 0.6 + rumeur * 0.4);
    viser("vent", 0.75 * (1 - 0.4 * bruit), 1.2);
    this.air.frequency.setTargetAtTime(2600 + 13000 * pres * pres, t, 0.2);
  }

  /** Joue un son une fois. `pan` : -1 à gauche, 1 à droite. `force` : 0 à 1. */
  jouer(nom, { pan = 0, force = 1, dans = 0 } = {}) {
    const c = this.ctx, k = MOMENTS[nom];
    if (!c || !k || force < 0.03 || c.state !== "running") return;
    const t = c.currentTime;
    if (t - (this.dernier.get(nom) ?? -99) < (REPOS[nom] ?? 0)) return;
    const tampon = this.tampons.get(k === 1 ? nom : `${nom}-${1 + Math.floor(Math.random() * k)}`);
    if (!tampon) return;
    this.dernier.set(nom, t);
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = tampon;
    s.playbackRate.value = 0.94 + Math.random() * 0.12; // jamais deux fois exactement le même
    g.gain.value = force;
    p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    const interfaceSon = nom === "ordre" || nom === "choisir" || nom === "tour" || nom.startsWith("alerte");
    s.connect(g).connect(p).connect(interfaceSon ? this.maitre : this.air);
    s.start(t + dans);
  }
}
