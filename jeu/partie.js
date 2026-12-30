// L'état de l'interface : ce qui est sélectionné, les ordres en préparation, le film en cours.
import { jouerTour, photographier, projeter } from "../moteur/bataille.js";
import { creerEffets } from "../moteur/terrain.js";
import { ennemisVisibles, grilleVisible } from "../moteur/vision.js";
import { porteeVue } from "../moteur/meteo.js";
import { construire, numeroter, OUVRAGES, travailDe } from "../moteur/ouvrages.js";
import { delaiOrdre } from "../moteur/grades.js";
import { partir } from "./messagers.js";
import { choisirAnecdote, situationsDu } from "./anecdotes.js";
import { angleCourt, borner } from "../moteur/geometrie.js";

export class Partie {
  /** `ia` : { penser(etat) } rend une promesse de { ordres, consignes, plan }. Voir jeu/adversaire.js. */
  constructor(etat, ia, camp = "io") {
    this.ia = ia;
    this.autre = null;          // en observateur : celui qui commande l'armée du bas, à ta place
    this.auto = true;           // en observateur : les tours s'enchaînent tout seuls
    this.pensees = [];          // en observateur : ce que chacun a pensé à chaque tour
    this.pensee = null;         // ce qu'Ia prépare pour le prochain tour, sans voir mes ordres
    this.enAttente = false;
    this.etat = etat;
    this.effets = creerEffets(etat.relief, () => porteeVue(etat));
    this.camp = camp;
    this.phase = "deploiement"; // puis "plan" et "film" à chaque tour
    this.type = "marcher";     // type d'ordre choisi en bas de l'écran
    this.selection = new Set();
    this.brouillons = new Map(); // ordres donnés pendant ce tour ; null = ordre effacé
    this.consignes = new Map();  // consignes changées pendant ce tour
    this.projections = new Map();
    this.film = null;
    // Secondes de bataille par seconde réelle : un tour se regarde en une demi-minute environ.
    this.rythmes = [2, 5, 10, 20, 40];
    this.rythme = etat.dureeTour > 200 ? 10 : 5;
    this.anecdote = null;
    this.anecdotesVues = new Set();
    this.pause = false;
    this.morts = [];           // les corps des tours précédents
    this.journal = [];         // une photo avant et après chaque tour, pour la leçon
    this.chantier = null;      // { trousse, travail, reste, type } : ce qu'on peut bâtir avant la bataille
    this.lot = 0;
  }

  get realiste() { return false; }
  get spectateur() { return Boolean(this.autre); }
  get armees() { return [...new Set(this.etat.unites.map((u) => u.nation ?? "grec"))]; }
  get zone() { return this.etat.places[this.camp].zone; }
  unite(id) { return this.etat.unites.find((u) => u.id === id); }
  mienne(u) { return u.camp === this.camp; }
  get choisies() { return this.etat.unites.filter((u) => this.selection.has(u.id) && !u.perdue); }

  ordreDe(u) { return this.brouillons.has(u.id) ? this.brouillons.get(u.id) : u.ordre; }

  donner(u, ordre) {
    if (this.phase === "deploiement") return this.placer(u, ordre);
    const cible = ordre?.cible != null && this.unite(ordre.cible);
    this.brouillons.set(u.id, ordre && { etape: 0, ...ordre, ...(cible && !ordre.vue && { vue: [cible.x, cible.y] }) });
    this.projections.delete(u.id);
  }

  /** Avant la bataille, un ordre place l'unité tout de suite, dans sa zone. */
  placer(u, ordre) {
    if (!ordre) return;
    const [x0, y0, x1, y1] = this.zone;
    if (ordre.chemin) {
      const [x, y] = ordre.chemin[ordre.chemin.length - 1];
      const px = borner(x, x0 + 10, x1 - 10), py = borner(y, y0, y1);
      if (this.etat.relief.bordEau(px, py) < 13) return;
      u.x = u.px = px; u.y = u.py = py;
    }
    if (ordre.cap != null) u.cap = ordre.cap;
    this.oublierVue();
  }

  /** Ce que voient mes troupes maintenant : les ennemis, et l'ombre du terrain. */
  vus() {
    if (this.spectateur) return (this.tousVus ??= new Set(this.etat.unites.map((u) => u.id)));
    if (this.phase !== "film") return (this.vusPlan ??= ennemisVisibles(this.etat.unites, this.camp, this.effets, this.etat.brouillard, this.etat.ouvrages));
    return this.vusA(this.film.t);
  }

  /** Pendant le film, la vue est refaite toutes les deux secondes de bataille. */
  vusA(t) {
    if (this.spectateur) return this.vus();
    const k = Math.min(this.film.images.length - 1, Math.floor(t / 2) * Math.round(2 / this.film.pas));
    if (!this.film.vus.has(k)) this.film.vus.set(k, ennemisVisibles(this.imageComplete(k), this.camp, this.effets, this.etat.brouillard, this.ouvrages(t)));
    return this.film.vus.get(k);
  }

  ombre() {
    if (this.phase !== "film") return (this.ombrePlan ??= grilleVisible(this.etat.unites, this.camp, this.effets, this.etat.relief, 20, this.etat.ouvrages));
    const k = Math.min(this.film.images.length - 1, Math.floor(this.film.t / 4) * Math.round(4 / this.film.pas));
    if (!this.film.ombres.has(k)) this.film.ombres.set(k, grilleVisible(this.imageComplete(k), this.camp, this.effets, this.etat.relief, 20, this.ouvrages()));
    return this.film.ombres.get(k);
  }

  /** Les ouvrages tels qu'ils sont à cet instant du film, ou maintenant. */
  ouvrages(t = this.film?.t ?? 0) {
    const l = this.etat.ouvrages ?? [], c = this.phase === "film" ? this.film.chantiers : null;
    if (!c?.length) return l.map((o) => ({ ...o, k: Number.isFinite(o.max) ? o.solidite / o.max : 1 }));
    const photo = c[Math.min(c.length - 1, Math.floor(t / 4))];
    return photo.map((p, i) => ({ ...(l[i] ?? {}), ...p }));
  }

  // ---------- Bâtir, avant la bataille ----------
  /** Rend une phrase si c'est impossible, sinon null. */
  empechement(type, points) {
    if (this.phase !== "deploiement" || !this.chantier) return "On ne bâtit plus : la bataille commence.";
    const cout = travailDe(type, points), [x0, y0, x1, y1] = this.zone, r = this.etat.relief;
    if (cout > this.chantier.reste) return `Il manque du temps : ${cout} heures, et il en reste ${this.chantier.reste}.`;
    if (points.some(([x, y]) => x < x0 - 20 || x > x1 + 20 || y < y0 - 20 || y > y1 + 20)) return "Trop loin : tes hommes ne bâtissent que dans leur zone.";
    if (points.some(([x, y]) => r.bordEau(x, y) < 8)) return "Pas dans l'eau.";
    return null;
  }

  batir(type, points) {
    if (this.empechement(type, points)) return false;
    const lot = ++this.lot, cout = travailDe(type, points), de = this.etat.ouvrages.length;
    const neufs = construire(type, this.camp, points, { lot, cout, ...(OUVRAGES[type].forme === "point" && { cap: this.etat.places[this.camp].cap ?? 0 }) });
    this.etat.ouvrages.push(...numeroter(neufs).map((o, i) => ({ ...o, id: `o${de + i}` })));
    this.chantier.reste -= cout;
    this.oublierVue();
    return true;
  }

  /** Défaire ce qu'on vient de bâtir : le travail est rendu, on n'a encore que des plans. */
  defaire(o) {
    if (this.phase !== "deploiement" || !o?.lot) return false;
    this.chantier.reste += o.cout;
    this.etat.ouvrages = numeroter(this.etat.ouvrages.filter((w) => w.lot !== o.lot));
    this.oublierVue();
    return true;
  }

  imageComplete(k) { return this.etat.unites.map((u, n) => ({ ...u, ...this.film.images[k][n] })); }
  visible(u) { return this.mienne(u) || this.vus().has(u.id); }
  oublierVue() { this.vusPlan = this.ombrePlan = null; }

  effacer() { for (const u of this.choisies) this.donner(u, null); }

  consignesDe(u) { return this.consignes.get(u.id) ?? u.consignes; }

  /** Pose, remplace ou retire la consigne numéro `i` de toutes les troupes choisies. */
  donnerConsigne(i, paire) {
    for (const u of this.choisies) {
      const l = this.consignesDe(u).map((c) => ({ ...c }));
      if (paire) l[Math.min(i, l.length)] = { ...paire, faite: false }; else l.splice(i, 1);
      this.consignes.set(u.id, l);
    }
  }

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

  /** Ia commence à réfléchir dès que le terrain est connu : elle n'attend pas mes ordres. */
  penser() {
    if (!this.spectateur) { this.pensee = this.etat.fin ? null : Promise.resolve(this.ia.penser(this.etat)); return; }
    const tour = this.etat.tour;
    this.pensee = this.etat.fin ? null : Promise.all([this.autre.penser(this.etat), this.ia.penser(this.etat)]).then(([io, ia]) => {
      this.pensees[tour] = { io: { plan: io.plan, chances: io.chances }, ia: { plan: ia.plan, chances: ia.chances } };
      return { plan: ia.plan, ordres: new Map([...io.ordres, ...ia.ordres]), consignes: new Map([...(io.consignes ?? []), ...(ia.consignes ?? [])]) };
    });
  }

  /** Rend vrai quand il s'est passé quelque chose. */
  async lancer() {
    if (this.phase === "deploiement") { this.phase = "plan"; this.penser(); return true; }
    if (this.phase !== "plan" || this.etat.fin || this.enAttente) return false;
    this.enAttente = true;
    const sienne = await this.pensee;
    this.enAttente = false;
    if (this.film) this.morts.push(...this.film.morts);
    this.planAdverse = sienne.plan ?? null; // gardé pour la leçon d'après-bataille
    const messages = this.spectateur ? [] : partir(this.etat, this.camp, this.brouillons, (u) => delaiOrdre(this.etat, u));
    const avant = photographier(this.etat), ordres = new Map([...sienne.ordres, ...this.brouillons]), consignes = new Map([...(sienne.consignes ?? []), ...this.consignes]);
    this.film = { ...jouerTour(this.etat, ordres, consignes), messages, t: 0, vus: new Map(), ombres: new Map() };
    this.oublierVue();
    this.journal.push({ avant, ordres, consignes, evenements: this.film.evenements, lancers: this.film.lancers, apres: photographier(this.etat) });
    // On n'apprend que ce qui arrive à ses troupes, ou à des ennemis en vue.
    for (const m of this.film.morts) m.vu = m.camp === this.camp || this.vusA(m.t).has(m.id);
    this.film.nouvelles = this.film.evenements.filter((e) => (this.spectateur ? !["consigne", "nouvelle", "releve"].includes(e.type) : false) || e.camp === this.camp || ["camp", "breche", "ruine", "moment"].includes(e.type) || e.type !== "consigne" && e.type !== "nouvelle" && this.vusA(e.t).has(e.id));
    this.anecdote = null;
    this.brouillons.clear();
    this.consignes.clear();
    this.projections.clear();
    this.pause = false;
    this.phase = "film";
    this.conseil = null;
    this.penser();
    return true;
  }

  /** L'état des deux camps à cet instant : { io: { x, y, prise, pris }, ia: … }. */
  camps() {
    const { camps } = this.etat;
    if (this.phase !== "film" || !this.film.prises.length) return camps;
    const p = this.film.prises[Math.min(this.film.prises.length - 1, Math.floor(this.film.t / this.film.pas))];
    return Object.fromEntries(["io", "ia"].filter((c) => camps[c]).map((c, i) => [c, { ...camps[c], prise: p[i], pris: p[i] >= 1 }]));
  }

  /** Avance le film. Renvoie vrai tant qu'il reste des images à montrer. */
  avancer(dtReel) {
    if (this.phase !== "film") return false;
    // Un moment d'histoire ne passe pas en un éclair : le film ralentit le temps de le lire.
    if (this.instant && (this.instant.reste -= dtReel) <= 0) this.instant = null;
    if (!this.pause) {
      const avant = this.film.t;
      this.film.t += dtReel * this.rythme * (this.instant ? 0.12 : 1);
      const m = this.film.evenements.find((e) => e.type === "moment" && e.t > avant && e.t <= this.film.t);
      if (m) this.instant = { ...m.moment, reste: 4 + m.moment.texte.length * 0.035 };
    }
    if (this.film.t >= this.dureeFilm) {
      this.phase = "plan";
      if (!this.film.raconte) { this.film.raconte = true; this.anecdote = choisirAnecdote(situationsDu(this.film, this.etat, this.camp), this.armees, this.anecdotesVues); }
    }
    return true;
  }

  /** Projette un autre film : le tour décisif, ou ce qu'il aurait pu être. */
  projeterFilm(film, titre) {
    this.film = { ...film, t: 0, vus: new Map(), ombres: new Map(), nouvelles: film.evenements, raconte: true, titre };
    for (const m of film.morts) m.vu = true;
    this.morts = [];
    this.pause = false;
    this.phase = "film";
  }

  accelerer() { this.rythme = this.rythmes[(this.rythmes.indexOf(this.rythme) + 1) % this.rythmes.length]; }

  /** Combien de temps mettra l'ordre à atteindre cette troupe. */
  delai(u) { return this.phase === "deploiement" ? 0 : delaiOrdre(this.etat, u); }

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
    return this.etat.unites.map((u, n) => this.poseA(this.film, u, n, this.film.t));
  }

  /** La troupe numéro `n` à l'instant `t` d'un film, entre deux images. */
  poseA(film, u, n, t) {
    const k = Math.min(t / film.pas, film.images.length - 1.001), i = Math.floor(k), f = k - i, a = film.images[i][n], b = film.images[i + 1][n], p = { ...u, ...a };
    p.x += (b.x - a.x) * f;
    p.y += (b.y - a.y) * f;
    const tour = angleCourt(b.cap - a.cap);
    // Un demi-tour est instantané : les hommes se retournent, la ligne ne tourne pas.
    p.cap = Math.abs(tour) > 2 ? a.cap : a.cap + tour * f;
    return p;
  }
}
