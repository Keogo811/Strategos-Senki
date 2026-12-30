// La souris et le clavier. Mêmes gestes que Lines of Battle :
// gauche pour choisir, droit pour ordonner, droit glissé pour tracer.
import { angleCourt, simplifier, toucheUnite } from "../moteur/geometrie.js";
import { construire, OUVRAGES, versSegment } from "../moteur/ouvrages.js";
import { devis } from "./chantier.js";
import { dessinerFantome, fantomeEn, RAYON_ENSEIGNE } from "./dessin-unites.js";
import { dessinerOuvrages } from "./dessin-ouvrages.js";
import { ORDRES } from "./textes.js";

const TOUCHES = { 1: "marcher", 2: "charger", 3: "tenir", 4: "harceler", 5: "replier" };
const SEUIL = 6; // pixels : en dessous, c'est un clic

export class Commandes {
  constructor(toile, vue, partie, { changer, signaler = () => {} }) {
    Object.assign(this, { toile, vue, partie, changer, signaler });
    this.actif = true;
    this.souris = null;   // [x, y] à l'écran
    this.geste = null;
    this.touches = new Set();
    this.enseignes = new Map(); // où est plantée chaque enseigne, tenu à jour par le dessin
    this.brancher();
  }

  sousLaSouris(ex, ey) {
    const [x, y] = this.vue.versCarte(ex, ey);
    const marge = 6 / this.vue.zoom;
    const unites = this.partie.poses().filter((u) => !u.perdue && this.partie.visible(u)); // là où on les voit
    // L'enseigne se clique aussi : c'est une cible bien plus facile que la troupe.
    const enseigne = unites.find((u) => { const p = this.enseignes.get(u.id); return p && (p.x - ex) ** 2 + (p.y - ey) ** 2 < (RAYON_ENSEIGNE + 4) ** 2; });
    if (enseigne) return enseigne;
    return unites
      .filter((u) => toucheUnite(u, x, y, marge))
      .sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2)[0] ?? null;
  }

  brancher() {
    const t = this.toile;
    t.addEventListener("contextmenu", (e) => e.preventDefault());
    // Pendant un geste sur la carte, les menus posés dessus s'effacent.
    const enGeste = () => document.body.classList.toggle("geste", Boolean(this.geste));
    t.addEventListener("pointerdown", (e) => { this.appuyer(e); enGeste(); });
    t.addEventListener("pointermove", (e) => this.glisser(e));
    t.addEventListener("pointerup", (e) => { this.relacher(e); enGeste(); });
    t.addEventListener("pointercancel", () => { this.geste = null; t.classList.remove("tire"); enGeste(); this.changer(); });
    t.addEventListener("pointerleave", () => { if (!this.geste) { this.souris = null; this.changer(); } });
    t.addEventListener("wheel", (e) => {
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : 1);
      if (!this.actif) return;
      this.vue.zoomer(Math.exp(-Math.max(-240, Math.min(240, d)) * 0.0014), e.clientX, e.clientY);
      this.changer();
    }, { passive: false });
    addEventListener("keydown", (e) => this.clavier(e));
    addEventListener("keyup", (e) => { this.touches.delete(e.code); this.touches.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); this.changer(); });
    addEventListener("blur", () => this.touches.clear());
  }

  appuyer(e) {
    if (this.geste || !this.actif) return;
    const p = [e.clientX, e.clientY];
    this.toile.setPointerCapture(e.pointerId);
    if (e.button === 1) { e.preventDefault(); this.toile.classList.add("tire"); this.geste = { nom: e.shiftKey ? "rotation" : "carte", bouton: 1, avant: p }; return; }
    if (this.partie.phase === "film" || this.partie.spectateur) return;
    const { chantier } = this.partie, bati = this.partie.phase === "deploiement" && chantier;
    if (bati && e.button === 0 && chantier.type) { this.geste = { nom: "batir", bouton: 0, debut: p, fin: p, type: chantier.type }; this.changer(); return; }
    if (bati && e.button === 2 && (chantier.type || !this.partie.selection.size)) {
      const o = this.ouvrageSous(...p);
      if (o && this.partie.defaire(o)) this.signaler("choisir"); else chantier.type = null;
      this.changer(); return;
    }
    if (e.button === 0) this.geste = { nom: "cadre", bouton: 0, debut: p, fin: p, ajouter: e.shiftKey };
    if (e.button === 2 && this.partie.selection.size) {
      const u = this.sousLaSouris(...p);
      const seule = this.partie.selection.size === 1 && u && this.partie.selection.has(u.id);
      this.geste = { nom: seule ? "tourner" : "tracer", bouton: 2, debut: p, fin: p, points: [this.vue.versCarte(...p)], sur: u };
    }
    this.changer();
  }

  glisser(e) {
    const p = [e.clientX, e.clientY];
    this.souris = p;
    const g = this.geste;
    if (g?.nom === "carte") { this.vue.deplacer(p[0] - g.avant[0], p[1] - g.avant[1]); g.avant = p; }
    else if (g?.nom === "rotation") { this.vue.tourner((p[0] - g.avant[0]) * 0.006); g.avant = p; }
    else if (g) {
      g.fin = p;
      g.bouge ||= Math.abs(p[0] - g.debut[0]) + Math.abs(p[1] - g.debut[1]) > SEUIL;
      if (g.nom === "tracer" && g.bouge) g.points.push(this.vue.versCarte(...p));
    }
    this.changer();
  }

  relacher(e) {
    const g = this.geste;
    if (!g || e.button !== g.bouton) return;
    this.geste = null;
    this.toile.classList.remove("tire");
    if (this.partie.phase !== "film") {
      if (g.nom === "cadre") this.choisir(g);
      if (g.nom === "batir" && this.partie.batir(g.type, this.trace(g))) this.signaler("ordre");
      if (g.nom === "tourner" && g.bouge) { this.tourner(g); this.signaler("ordre"); }
      if (g.nom === "tracer") { this.ordonner(g); this.signaler("ordre"); }
    }
    this.changer();
  }

  /** Les deux bouts d'un ouvrage qu'on trace ; sans glisser, un seul tronçon face à l'ennemi. */
  trace(g) {
    const a = this.vue.versCarte(...g.debut), b = this.vue.versCarte(...g.fin);
    if (OUVRAGES[g.type].forme !== "ligne") return [b];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 14) return [a, b];
    const c = (this.partie.etat.places[this.partie.camp].cap ?? 0) + Math.PI / 2;
    return [[a[0] - Math.cos(c) * 13, a[1] - Math.sin(c) * 13], [a[0] + Math.cos(c) * 13, a[1] + Math.sin(c) * 13]];
  }

  ouvrageSous(ex, ey) {
    const [x, y] = this.vue.versCarte(ex, ey);
    return this.partie.etat.ouvrages.find((o) => o.lot && (o.x1 != null ? versSegment(x, y, o).d < 9 : Math.hypot(o.x - x, o.y - y) < Math.max(12, o.r)));
  }

  choisir(g) {
    const { partie, vue } = this;
    if (!g.ajouter) partie.selection.clear();
    if (!g.bouge) {
      const u = this.sousLaSouris(...g.debut);
      if (!u || !partie.mienne(u)) return;
      this.signaler("choisir");
      g.ajouter && partie.selection.has(u.id) ? partie.selection.delete(u.id) : partie.selection.add(u.id);
      return;
    }
    const [x0, x1] = [g.debut[0], g.fin[0]].sort((a, b) => a - b);
    const [y0, y1] = [g.debut[1], g.fin[1]].sort((a, b) => a - b);
    for (const u of partie.etat.unites) {
      const [x, y] = vue.versEcran(u.x, u.y);
      if (partie.mienne(u) && !u.perdue && x >= x0 && x <= x1 && y >= y0 && y <= y1) partie.selection.add(u.id);
    }
    if (partie.selection.size) this.signaler("choisir");
  }

  capVers(u, ecran) {
    const [x, y] = this.vue.versCarte(...ecran);
    return Math.atan2(y - u.y, x - u.x);
  }

  tourner(g) {
    const [u] = this.partie.choisies;
    this.partie.donner(u, { type: "marcher", cap: this.capVers(u, g.fin) });
  }

  /** « Tenir » n'a pas de destination : si on désigne un endroit, on y marche. */
  get typeAvecChemin() { return this.partie.type === "tenir" ? "marcher" : this.partie.type; }

  ordonner(g) {
    const { partie } = this;
    const unites = partie.choisies, type = this.typeAvecChemin;
    if (g.bouge) {
      if (unites.length === 1) partie.donner(unites[0], { type, chemin: simplifier(g.points).slice(1) });
      else for (const r of this.repartir(unites, g.points)) partie.donner(r.u, { type, chemin: [[r.x, r.y]], cap: r.cap });
      return;
    }
    const [x, y] = g.points[0];
    if (g.sur && !partie.mienne(g.sur) && partie.phase !== "deploiement") {
      for (const u of unites) partie.donner(u, { type, cible: g.sur.id });
    } else if (g.sur && !partie.selection.has(g.sur.id)) {
      // En colonne : chacune suit la précédente.
      let devant = g.sur.id;
      for (const u of unites) { partie.donner(u, { type, suivre: devant }); devant = u.id; }
    } else {
      const cx = unites.reduce((s, u) => s + u.x, 0) / unites.length;
      const cy = unites.reduce((s, u) => s + u.y, 0) / unites.length;
      for (const u of unites) {
        partie.donner(u, { type, chemin: [[x + u.x - cx, y + u.y - cy]], cap: unites.length > 1 ? u.cap : null });
      }
    }
  }

  /** Range les unités le long de la ligne tracée, sur plusieurs rangs si elle est trop courte. */
  repartir(unites, points) {
    const trace = simplifier(points, 8);
    const longueurs = [0];
    for (let i = 1; i < trace.length; i++) longueurs.push(longueurs[i - 1] + Math.sqrt((trace[i][0] - trace[i - 1][0]) ** 2 + (trace[i][1] - trace[i - 1][1]) ** 2));
    const total = longueurs[longueurs.length - 1];
    const [ax, ay] = trace[0], [bx, by] = trace[trace.length - 1];
    const dx = bx - ax, dy = by - ay;
    const triees = [...unites].sort((a, b) => (a.x - b.x) * dx + (a.y - b.y) * dy);

    // Les légers devant, les lourds en ligne, la cavalerie aux deux bouts.
    const ecart = 9;
    const enRangees = (liste) => {
      const r = [[]];
      let place = 0;
      for (const u of liste) {
        if (place && place + u.front > total + 12) { r.push([]); place = 0; }
        r[r.length - 1].push(u);
        place += u.front + ecart;
      }
      return r.filter((x) => x.length);
    };
    const de = (...types) => triees.filter((u) => types.includes(u.type));
    const legeres = de("legere"), lourdes = de("lourde", "archers"), cavaliers = de("cavalerie");
    const ligne = lourdes.length ? enRangees(lourdes) : [[]];
    cavaliers.forEach((u, i) => (i < cavaliers.length / 2 ? ligne[0].unshift(u) : ligne[0].push(u)));
    const rangees = [];
    if (ligne[0].length) ligne.forEach((r, i) => rangees.push([r, -28 * i]));
    enRangees(legeres).forEach((r, i) => rangees.push([r, ligne[0].length ? 34 + 20 * i : -20 * i]));
    const mx = unites.reduce((s, u) => s + Math.cos(u.cap), 0), my = unites.reduce((s, u) => s + Math.sin(u.cap), 0);
    const sur = (d) => {
      let i = 1;
      while (i < trace.length - 1 && longueurs[i] < d) i++;
      const f = (d - longueurs[i - 1]) / (longueurs[i] - longueurs[i - 1] || 1); // peut déborder des deux bouts
      const tx = trace[i][0] - trace[i - 1][0], ty = trace[i][1] - trace[i - 1][1];
      // Des deux côtés possibles, on garde celui que les unités regardent déjà.
      let cap = Math.atan2(-tx, ty);
      if (Math.cos(cap) * mx + Math.sin(cap) * my < 0) cap = angleCourt(cap + Math.PI);
      return { x: trace[i - 1][0] + tx * f, y: trace[i - 1][1] + ty * f, cap };
    };
    const sortie = [];
    for (const [rangee, avance] of rangees) {
      const somme = rangee.reduce((s, u) => s + u.front, 0);
      const vide = Math.max(ecart, Math.min(60, (total - somme) / Math.max(1, rangee.length - 1)));
      let d = (total - somme - vide * (rangee.length - 1)) / 2;
      for (const u of rangee) {
        const p = sur(rangee.length === 1 ? total / 2 : d + u.front / 2);
        sortie.push({ u, x: p.x + Math.cos(p.cap) * avance, y: p.y + Math.sin(p.cap) * avance, cap: p.cap });
        d += u.front + vide;
      }
    }
    return sortie;
  }

  clavier(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !this.actif) return;
    const { partie, vue } = this;
    if (e.key.startsWith("Arrow")) { this.touches.add(e.key); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") vue.zoomer(1.2);
    else if (e.key === "-") vue.zoomer(1 / 1.2);
    // On lit la position des touches, pas leur lettre : ZQSD en AZERTY, WASD en QWERTY.
    // De même pour tourner : A et E en AZERTY, Q et E en QWERTY. Et les chiffres marchent sans Maj.
    else if (/^Key[QEWASD]$/.test(e.code)) this.touches.add(e.code);
    else if (/^Digit[1-5]$/.test(e.code) || /^Numpad[1-5]$/.test(e.code)) partie.choisirType(TOUCHES[e.code.slice(-1)]);
    else if (e.key.toLowerCase() === "y") partie.effacer();
    else if (e.key.toLowerCase() === "v") this.touches.add("v");
    else if (e.key === "Escape") partie.selection.clear();
    else if (!this.raccourci?.(e)) return;
    this.changer();
  }

  /** Ce que le geste en cours va produire. */
  dessiner(ctx) {
    const g = this.geste;
    const { partie, vue } = this;
    if (g?.nom === "batir") {
      const pts = this.trace(g), d = devis(partie, g.type, pts);
      ctx.save(); ctx.globalAlpha = d.bon ? 0.85 : 0.35;
      for (const dessus of [false, true]) dessinerOuvrages(ctx, vue, construire(g.type, partie.camp, pts).map((o, i) => ({ ...o, id: `o${i}`, k: 1 })), partie.camp, { dessus });
      ctx.restore();
    }
    if (!g?.bouge || g.nom === "batir") return;
    ctx.save();
    if (g.nom === "cadre") {
      const [x0, y0] = g.debut, [x1, y1] = g.fin;
      ctx.fillStyle = "rgba(244,230,196,.12)"; ctx.strokeStyle = "#f4e6c4"; ctx.lineWidth = 1.2;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    } else if (g.nom === "tourner") {
      const [u] = partie.choisies;
      if (u) dessinerFantome(ctx, vue, { ...u, cap: this.capVers(u, g.fin) }, ORDRES.marcher.couleur);
    } else if (g.nom === "tracer") {
      const couleur = ORDRES[this.typeAvecChemin].couleur, unites = partie.choisies;
      ctx.strokeStyle = couleur; ctx.lineWidth = 2.5; ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath();
      if (unites.length === 1) ctx.moveTo(...vue.versEcran(unites[0].x, unites[0].y));
      g.points.forEach((p, i) => { const q = vue.versEcran(...p); i || unites.length === 1 ? ctx.lineTo(...q) : ctx.moveTo(...q); });
      ctx.stroke();
      if (unites.length > 1) for (const r of this.repartir(unites, g.points)) dessinerFantome(ctx, vue, fantomeEn(r.u, r.x, r.y, r.cap), couleur);
    }
    ctx.restore();
  }

  /** Ce que ferait un clic ici : affiché à côté du pointeur. */
  get apercu() {
    if (this.souris && this.geste?.nom === "batir") { const d = devis(this.partie, this.geste.type, this.trace(this.geste)); return { texte: d.texte, couleur: d.bon ? "#ffc81f" : "#ff5a30" }; }
    if (!this.souris || this.geste || !this.actif || this.partie.phase === "film") return null;
    if (this.partie.phase === "deploiement" && this.partie.chantier?.type) return { texte: OUVRAGES[this.partie.chantier.type].forme === "ligne" ? "Appuie et tire pour tracer" : "Clique pour poser", sol: true, couleur: "#ffc81f" };
    const u = this.sousLaSouris(...this.souris), { partie } = this;
    const choix = partie.selection.size > 0, plan = partie.phase === "plan";
    const type = ORDRES[this.typeAvecChemin];
    if (u && partie.mienne(u)) return { sur: u, texte: partie.selection.has(u.id) ? (plan ? "Clic droit glissé : la tourner" : null) : choix && plan ? "Clic droit : la suivre" : null };
    if (u) return { sur: u, texte: choix && plan ? `Clic droit : ${{ marcher: "avancer sur lui", charger: "l'attaquer", harceler: "le harceler de loin", replier: "reculer devant lui" }[this.typeAvecChemin]}` : null, couleur: type.couleur };
    if (!choix) return { sol: true };
    return { sol: true, texte: plan ? `Clic droit : ${type.nom.toLowerCase()} ici` : "Clic droit : placer ici", couleur: plan ? type.couleur : null };
  }
}
