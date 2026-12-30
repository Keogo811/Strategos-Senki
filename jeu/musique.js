// La musique du jeu libre 0 A.D. (voir musiques/LICENCE.md). Deux morceaux se fondent l'un dans
// l'autre. Elle baisse pendant les combats : on doit entendre les hommes, pas l'orchestre.
import { reglages } from "./reglages.js";
import { cultureDe } from "../armees/index.js";

const LISTES = {
  menu: ["menu", "menu-2"], grec: ["grec", "grec-2"], rome: ["rome", "rome-2"], cesar: ["rome-3", "rome"], macedoine: ["macedoine", "macedoine-2"], epire: ["macedoine-2", "macedoine"], gaule: ["gaule", "gaule-2"], germains: ["gaule-2", "gaule"], campagne: ["campagne", "campagne-2"], siege: ["siege", "siege-2"], exil: ["exil"],
  perse: ["perse", "perse-2"], carthage: ["carthage", "carthage-2"],
  parthes: ["perse-2", "perse"], combat: ["combat", "combat-2"], victoire: ["victoire"], defaite: ["defaite"],
};
const FONDU = 2.2; // secondes

export class Musique {
  constructor() { this.liste = null; this.piste = null; this.rang = 0; this.niveau = 1; this.sortantes = new Set(); this.erreurs = []; }

  /** Change d'ambiance. La même ambiance continue sans coupure. */
  jouer(liste, { niveau = 1 } = {}) {
    this.niveau = niveau;
    if (!LISTES[liste]) liste = cultureDe(liste);
    if (liste === this.liste && this.piste) return this.appliquer();
    this.liste = liste;
    if (!reglages.musique) return;
    this.rang = Math.floor(Math.random() * LISTES[liste].length);
    this.lancer();
  }

  lancer() {
    this.quitter(this.piste);
    const noms = LISTES[this.liste], nom = noms[this.rang % noms.length];
    const a = new Audio(new URL(`../musiques/${nom}.mp3`, import.meta.url).href);
    a.volume = 0; a.dataset.nom = nom;
    // Un morceau de fin ne se répète pas ; les autres s'enchaînent.
    a.onended = () => { if (a !== this.piste) return; this.piste = null; if (this.liste === "victoire" || this.liste === "defaite") return; this.rang++; this.lancer(); };
    a.onerror = () => { this.erreurs.push(nom); console.warn(`Musique absente : ${nom}`); };
    this.piste = a;
    a.play().catch(() => { /* le navigateur attend un geste du joueur : on réessaiera */ this.bloquee = true; });
    this.glisser();
  }

  quitter(a) { if (!a) return; this.sortantes.add(a); this.glisser(); }

  /** Rapproche doucement chaque volume de sa cible. */
  glisser() {
    this.horloge ??= setInterval(() => {
      const pas = 0.05 / FONDU, cible = reglages.musique ? reglages.volumeMusique * this.niveau : 0;
      let bouge = false;
      if (this.piste) { const e = cible - this.piste.volume; if (Math.abs(e) > 0.004) { this.piste.volume = Math.max(0, Math.min(1, this.piste.volume + Math.sign(e) * Math.min(Math.abs(e), pas))); bouge = true; } else if (!cible && !this.piste.paused) this.piste.pause(); }
      for (const a of this.sortantes) { a.volume = Math.max(0, a.volume - pas); if (a.volume <= 0.002) { a.pause(); a.removeAttribute("src"); a.load(); this.sortantes.delete(a); } else bouge = true; }
      if (!bouge) { clearInterval(this.horloge); this.horloge = null; }
    }, 50);
  }

  /** Après un réglage changé, ou après le premier clic du joueur. */
  appliquer() {
    if (reglages.musique && this.liste) {
      if (!this.piste) { if (!["victoire", "defaite"].includes(this.liste)) this.lancer(); }
      else if (this.piste.paused) this.piste.play().catch(() => {});
    }
    this.glisser();
  }
}
