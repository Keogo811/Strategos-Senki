// La bataille du menu : on reçoit les films d'un fil séparé, et une caméra lente suit la mêlée.
import { NATIONS } from "../armees/index.js";
import { Partie } from "./partie.js";

export class Demo {
  /** `changer` est appelé quand il y a quelque chose de nouveau à dessiner. */
  constructor(relief, changer) {
    this.relief = relief; this.partie = null; this.suivant = null; this.horloge = 0; this.titre = ""; this.fil = null;
    try {
      this.fil = new Worker(new URL("./fil-demo.js", import.meta.url), { type: "module" });
      this.fil.onmessage = ({ data }) => { if (this.partie) this.suivant = data; else this.montrer(data); changer(); };
      this.fil.onerror = (e) => { console.warn("Bataille du menu :", e.message); this.arreter(); };
      this.fil.postMessage({ carte: relief.carte });
    } catch { this.fil = null; }
  }

  montrer({ neuve, etat, nations, film, depuis }) {
    const morts = neuve || !this.partie ? [] : [...this.partie.morts, ...this.partie.film.morts], cadrage = this.partie && !neuve ? this.partie.cadrage : null;
    const p = (this.partie = new Partie({ ...etat, relief: this.relief, fin: null }, { penser: () => null }));
    for (const m of film.morts) m.vu = true;
    p.film = { ...film, messages: [], t: depuis, vus: new Map(), ombres: new Map(), nouvelles: film.evenements.filter((e) => ["fuite", "poche", "aneantie", "debacle", "chefmort", "flanc", "percee", "camp"].includes(e.type)), raconte: true };
    p.phase = "film"; p.rythme = 5; p.morts = morts; p.cadrage = cadrage; p.enseignes = this.enseignes ?? new Map();
    this.titre = `${NATIONS[nations.io].nom} contre ${NATIONS[nations.ia].nom}`;
    this.suivant = null;
    this.fil?.postMessage({ suite: true });
  }

  /** Fait avancer le film et la caméra. `gauche`, `bas` : la place prise par le menu, en pixels. Rend vrai s'il faut continuer. */
  avancer(dt, vue, gauche, bas) {
    const p = this.partie;
    if (!p) return false;
    p.film.t = Math.min(p.film.t + dt * p.rythme, p.dureeFilm - 0.01);
    if (p.film.t >= p.dureeFilm - 0.02 && this.suivant) this.montrer(this.suivant);
    this.cadrer(dt, vue, gauche, bas);
    return true;
  }

  cadrer(dt, vue, gauche, bas) {
    const p = this.partie, l = p.poses().filter((u) => !u.perdue), feu = l.filter((u) => u.engage), foule = feu.length ? feu : l.filter((u) => !u.fuite);
    if (!foule.length) return;
    this.horloge += dt;
    // On regarde un combat à la fois, et on passe au suivant toutes les quelques secondes.
    if (feu.length && (!this.sujet || this.horloge > this.change || !feu.some((u) => u.id === this.sujet))) {
      // Plutôt là où il y a du monde : une mêlée de lignes vaut mieux que deux cavaliers perdus.
      const foules = feu.map((a) => ({ id: a.id, n: l.reduce((s, b) => s + (Math.hypot(a.x - b.x, a.y - b.y) < 170 ? b.effectif : 0), 0) })).sort((a, b) => b.n - a.n);
      this.sujet = foules[Math.floor(Math.random() ** 2 * Math.min(foules.length, 6))].id; this.change = this.horloge + 11 + Math.random() * 6; this.pres = 1.9 + Math.random() * 2.4;
    }
    const u = foule.find((v) => v.id === this.sujet), cx = u?.x ?? foule.reduce((s, v) => s + v.x, 0) / foule.length, cy = u?.y ?? foule.reduce((s, v) => s + v.y, 0) / foule.length;
    const but = { x: cx, y: cy, z: u ? this.pres : 1.5 }, c = (p.cadrage ??= { ...but }), k = 1 - Math.exp(-dt * 0.5);
    c.x += (but.x - c.x) * k; c.y += (but.y - c.y) * k; c.z += (but.z - c.z) * k * 0.7;
    vue.angle = 0; vue.zoom = c.z; vue.borner();
    vue.x = c.x - gauche / 2 / vue.zoom; vue.y = c.y + bas / 2 / vue.zoom;
    vue.limiter();
  }

  arreter() { this.fil?.terminate(); this.fil = null; this.partie = this.suivant = null; }
}
