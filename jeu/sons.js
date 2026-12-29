// Tous les sons sont fabriqués ici, sans aucun fichier audio.
// Deux couches : une ambiance continue réglée par la bataille, et des bruits ponctuels.

const VOLUME_CLE = "strategos-volume";

export class Sons {
  constructor() {
    this.ctx = null;
    this.muet = false;
    this.volume = 0.7;
    try {
      const v = localStorage.getItem(VOLUME_CLE);
      if (v !== null && Number.isFinite(Number(v))) this.volume = Math.max(0, Math.min(1, Number(v)));
    } catch { /* sans stockage, on garde la valeur par défaut */ }
    this.reste = { pas: 0, fer: 0, galop: 0, oiseau: 2 };
    this.calme = 1;
  }

  /** Les navigateurs n'autorisent le son qu'après un geste du joueur. */
  demarrer(ctx = null) {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const Contexte = globalThis.AudioContext;
    if (!ctx && !Contexte) return;
    const c = (this.ctx = ctx ?? new Contexte());
    this.maitre = c.createGain();
    const limite = c.createDynamicsCompressor();
    limite.threshold.value = -14; limite.ratio.value = 6;
    this.maitre.connect(limite).connect(c.destination);
    this.maitre.gain.value = this.volume * 0.9;

    const n = c.sampleRate * 3, tampon = c.createBuffer(1, n, c.sampleRate), d = tampon.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.bruit = tampon;

    this.vent = this.nappe("lowpass", 420, 0.5, 0.055);
    const souffle = c.createOscillator(), ampleur = c.createGain();
    souffle.frequency.value = 0.09; ampleur.gain.value = 170;
    souffle.connect(ampleur).connect(this.vent.filtre.frequency); souffle.start();
    this.foule = this.nappe("bandpass", 480, 0.9, 0);   // la rumeur des hommes
    this.clameur = this.nappe("bandpass", 1050, 1.4, 0); // les cris, au contact
    if (!ctx) this.horloge = setInterval(() => this.oiseaux(), 700);
  }

  nappe(type, frequence, q, gain) {
    const c = this.ctx, source = c.createBufferSource(), filtre = c.createBiquadFilter(), g = c.createGain();
    source.buffer = this.bruit; source.loop = true; source.loopStart = Math.random();
    filtre.type = type; filtre.frequency.value = frequence; filtre.Q.value = q;
    g.gain.value = gain;
    source.connect(filtre).connect(g).connect(this.maitre);
    source.start();
    return { filtre, gain: g.gain };
  }

  regler(volume) {
    this.volume = volume;
    this.muet = false;
    try { localStorage.setItem(VOLUME_CLE, String(volume)); } catch { /* tant pis */ }
    this.appliquer();
  }
  basculer() { this.muet = !this.muet; this.appliquer(); }
  appliquer() { if (this.ctx) this.maitre.gain.setTargetAtTime(this.muet ? 0 : this.volume * 0.9, this.ctx.currentTime, 0.05); }

  /** Une bouffée de bruit filtré : pas, choc, souffle. */
  souffler(t, { type = "lowpass", f = 300, f2 = f, q = 1, duree = 0.1, gain = 0.2, attaque = 0.004 }) {
    const c = this.ctx, s = c.createBufferSource(), filtre = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.bruit;
    filtre.type = type; filtre.Q.value = q;
    filtre.frequency.setValueAtTime(f, t); filtre.frequency.exponentialRampToValueAtTime(f2, t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(filtre).connect(g).connect(this.maitre);
    s.start(t, Math.random() * 2, duree + 0.05);
  }

  /** Une note simple, pour le fer et les tambours. */
  tinter(t, f, duree, gain, type = "sine", f2 = f) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(this.maitre);
    o.start(t); o.stop(t + duree + 0.02);
  }

  /** Une trompe de bronze : timbre riche, attaque un peu fausse, comme un vrai souffle. */
  trompe(t, f, duree, gain) {
    const c = this.ctx, filtre = c.createBiquadFilter(), g = c.createGain();
    filtre.type = "lowpass"; filtre.Q.value = 2;
    filtre.frequency.setValueAtTime(f * 1.5, t); filtre.frequency.linearRampToValueAtTime(f * 5, t + 0.12); filtre.frequency.linearRampToValueAtTime(f * 3, t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.07);
    g.gain.setValueAtTime(gain, t + duree * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    for (const ecart of [-5, 6]) {
      const o = c.createOscillator();
      o.type = "sawtooth"; o.detune.value = ecart;
      o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
      o.connect(filtre); o.start(t); o.stop(t + duree + 0.05);
    }
    filtre.connect(g).connect(this.maitre);
  }

  tambour(t, gain = 0.5) { this.tinter(t, 105, 0.32, gain, "sine", 48); this.souffler(t, { f: 900, f2: 200, duree: 0.06, gain: gain * 0.35 }); }

  fer(t, gain) {
    const f = 1500 + Math.random() * 1700;
    for (const [k, d] of [[1, 0.2], [1.53, 0.13], [2.71, 0.08]]) this.tinter(t, f * k, d, gain / k, "triangle", f * k * 0.99);
    this.souffler(t, { type: "bandpass", f: 3200, q: 0.8, duree: 0.04, gain: gain * 1.3 });
  }

  oiseaux() {
    if (!this.ctx || this.calme < 0.6 || Math.random() > 0.3 || this.ctx.state !== "running") return;
    const f = 2700 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) this.tinter(this.ctx.currentTime + 0.03 + i * 0.12, f * (1 + Math.random() * 0.12), 0.09, 0.012, "sine", f * (0.8 + Math.random() * 0.5));
  }

  /** Règle l'ambiance d'après ce qu'on voit : hommes en marche, à la course, en mêlée. */
  ambiance({ dt, marche = 0, course = 0, chevaux = 0, melee = 0, fuite = 0 }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, r = this.reste;
    this.calme = 1 - Math.min(1, melee / 2 + (course + chevaux) / 6 + marche / 14);
    this.foule.gain.setTargetAtTime(Math.min(0.14, 0.008 * marche + 0.022 * course + 0.028 * melee), t, 0.3);
    this.clameur.gain.setTargetAtTime(Math.min(0.11, 0.02 * melee + 0.022 * fuite), t, 0.25);
    this.vent.gain.setTargetAtTime(0.055 * (0.4 + 0.6 * this.calme), t, 0.6);
    if (!dt) return;
    r.pas -= dt; r.fer -= dt; r.galop -= dt;
    if ((marche || course) && r.pas <= 0) {
      const g = Math.min(0.24, 0.05 + 0.014 * (marche + course * 1.6));
      for (let i = 0; i < 4; i++) this.souffler(t + 0.02 + Math.random() * 0.07, { f: 260, f2: 90, duree: 0.11, gain: g / 2 });
      r.pas = course > marche ? 0.3 : 0.52;
    }
    if (chevaux && r.galop <= 0) {
      const g = Math.min(0.26, 0.1 + 0.05 * chevaux);
      [0, 0.1, 0.19].forEach((d, i) => this.souffler(t + 0.02 + d, { f: 190 + i * 45, f2: 70, duree: 0.09, gain: g }));
      r.galop = 0.42;
    }
    if (melee && r.fer <= 0) {
      this.fer(t + 0.01, 0.035 + Math.random() * 0.05);
      if (Math.random() < 0.4) this.souffler(t + 0.02, { f: 420, f2: 110, duree: 0.12, gain: 0.16 }); // un bouclier
      r.fer = (0.05 + Math.random() * 0.3) / Math.min(4, melee * 0.7);
    }
  }

  jouer(nom) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    const sons = {
      clic: () => { this.souffler(t, { type: "bandpass", f: 1500, f2: 700, q: 3, duree: 0.045, gain: 0.2 }); },
      choisir: () => { this.souffler(t, { type: "bandpass", f: 900, f2: 500, q: 2, duree: 0.06, gain: 0.22 }); this.tinter(t, 520, 0.07, 0.03, "triangle"); },
      ordre: () => { this.souffler(t, { type: "bandpass", f: 700, f2: 350, q: 2, duree: 0.07, gain: 0.3 }); this.tinter(t + 0.05, 390, 0.12, 0.05, "triangle"); },
      tour: () => { this.tambour(t, 0.5); this.tambour(t + 0.28, 0.38); this.tambour(t + 0.42, 0.55); this.trompe(t + 0.5, 233, 0.9, 0.11); },
      javelots: () => { for (let i = 0; i < 6; i++) this.souffler(t + i * 0.035, { type: "bandpass", f: 2300, f2: 700, q: 2, duree: 0.3, gain: 0.05, attaque: 0.07 }); for (let i = 0; i < 5; i++) this.souffler(t + 0.4 + Math.random() * 0.2, { f: 700, f2: 180, duree: 0.05, gain: 0.12 }); },
      choc: () => { this.tambour(t, 0.55); this.souffler(t, { f: 1400, f2: 160, duree: 0.38, gain: 0.4 }); for (let i = 0; i < 7; i++) this.fer(t + Math.random() * 0.22, 0.05); },
      flanc: () => { this.trompe(t, 311, 0.26, 0.1); this.trompe(t + 0.28, 294, 0.5, 0.12); },
      fuite: () => { this.trompe(t, 262, 0.35, 0.09); this.trompe(t + 0.33, 208, 0.4, 0.09); this.trompe(t + 0.7, 156, 0.95, 0.11); this.souffler(t, { type: "bandpass", f: 1300, f2: 600, q: 1.5, duree: 1.4, gain: 0.16, attaque: 0.3 }); },
      percee: () => { this.trompe(t, 233, 0.2, 0.1); this.trompe(t + 0.19, 311, 0.2, 0.1); this.trompe(t + 0.38, 466, 0.85, 0.12); this.tambour(t + 0.38, 0.45); },
      brisee: () => { this.souffler(t, { f: 2200, f2: 120, duree: 0.5, gain: 0.35 }); this.trompe(t + 0.1, 185, 0.6, 0.1); },
      rallie: () => { for (let i = 0; i < 6; i++) this.tambour(t + i * 0.09, 0.16 + i * 0.04); this.trompe(t + 0.55, 311, 0.6, 0.09); },
      victoire: () => { [233, 311, 349, 466].forEach((f, i) => this.trompe(t + i * 0.3, f, i === 3 ? 1.8 : 0.32, 0.12)); this.tambour(t + 0.9, 0.55); },
      defaite: () => { [233, 208, 175, 117].forEach((f, i) => this.trompe(t + i * 0.55, f, i === 3 ? 2 : 0.6, 0.11)); },
    };
    sons[nom]?.();
  }
}
