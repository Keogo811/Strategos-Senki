// Ce que les hommes construisent : fossés, palissades, pièges, tours, et les machines de siège.
// Ce ne sont pas des troupes. Un ouvrage ne donne aucun bonus : il arrête, il ralentit, il défait
// les rangs, et il oblige l'autre à venir se battre là où on l'attend.
// Une ligne est coupée en tronçons : on y ouvre une brèche, on ne la fait pas tomber d'un bloc.
// Origine de chaque nombre : SOURCES.md.

import { borner, distance } from "./geometrie.js";
import { disques, fiche } from "./unites.js";

export const TRONCON = 26; // mètres

/**
 * forme : "ligne" (deux bouts), "zone" (centre et rayon) ou "point".
 * travail : ce que ça coûte, en heures pour mille hommes, par tronçon ou par pièce.
 * solidite : en « hommes-secondes » pour l'abattre à la hache et à la main.
 * bloque : personne ne passe tant que c'est debout, sauf ceux qui l'ont construit (ils ont des portes).
 * gene : ce que vaut l'attaquant qui se bat par-dessus ; abri : ce que le défenseur y gagne en protection.
 */
export const OUVRAGES = {
  fosse: { nom: "Fossé", forme: "ligne", travail: 2, largeur: 5, solidite: Infinity, texte: "Ralentit et défait les rangs. Un cheval ne le passe presque pas. Il arrête aussi les machines, le temps de le combler." },
  barricade: { nom: "Barricade", forme: "ligne", travail: 1, largeur: 4, solidite: 2600, bloque: true, gene: 0.7, abri: 1.1, legers: true, bois: true, texte: "Des arbres abattus, branches vers l'ennemi. Vite faite, vite ouverte. Les troupes légères passent à travers." },
  palissade: { nom: "Palissade", forme: "ligne", travail: 3, largeur: 3, solidite: 9000, bloque: true, gene: 0.5, abri: 1.25, bois: true, texte: "Des pieux serrés sur un talus. On se bat par-dessus, et l'avantage est à celui qui est derrière." },
  rempart: { nom: "Rempart", forme: "ligne", travail: 6, largeur: 5, solidite: 24000, bloque: true, gene: 0.38, abri: 1.38, bois: true, texte: "Terre, pieux et créneaux, comme à Alésia. Sans machines, l'ouvrir prend longtemps." },
  muraille: { nom: "Muraille", forme: "ligne", travail: 40, largeur: 8, solidite: 400000, bloque: true, gene: 0.06, abri: 1.9, mur: true, texte: "Le mur d'une ville. À la main, on ne l'ouvre pas : il faut un bélier, des pierres ou une tour." },
  porte: { nom: "Porte", forme: "ligne", travail: 20, largeur: 6, solidite: 60000, bloque: true, gene: 0.1, abri: 1.7, mur: true, texte: "Le point faible de toutes les villes." },
  // Un rocher ou un à-pic : à personne, pour personne. Le relief le montre déjà.
  falaise: { nom: "Falaise", forme: "ligne", travail: 0, largeur: 4, solidite: Infinity, bloque: true, gene: 0, abri: 1, mur: true, texte: "On ne passe pas." },
  lys: { nom: "Trous à pieux", forme: "zone", travail: 2, rayon: 26, solidite: 1, cache: true, texte: "Des trous coniques, un pieu durci au feu au fond, des branches par-dessus. César les appelle des lys. L'ennemi ne les voit pas." },
  tour: { nom: "Tour de guet", forme: "point", travail: 5, rayon: 5, solidite: 14000, bois: true, oeil: 12, tir: { arme: "fleches", portee: 150, touche: 0.4, trouble: 0.004, cadence: 9 }, texte: "Des archers en hauteur. Elle voit loin, et par-dessus les bois." },
  scorpion: { nom: "Scorpion", forme: "point", machine: true, travail: 4, rayon: 3, solidite: 1500, bois: true, tir: { arme: "traits", portee: 330, touche: 0.7, trouble: 0.012, cadence: 14 }, texte: "Une grosse arbalète sur pied. Peu de morts, mais très loin, et personne ne veut rester devant." },
  baliste: { nom: "Lanceur de pierres", forme: "point", machine: true, travail: 8, rayon: 4, solidite: 2500, bois: true, mini: 60, tir: { arme: "blocs", portee: 360, touche: 2, trouble: 0.03, cadence: 45, mur: 5200 }, texte: "Des pierres de vingt-cinq kilos. Contre un mur ou une palissade d'abord, contre une foule serrée ensuite." },
  belier: { nom: "Bélier", forme: "point", machine: true, travail: 6, rayon: 5, solidite: 16000, bois: true, avance: 0.42, frappe: 900, texte: "Un tronc ferré sous un toit de peaux. Il avance si des fantassins le poussent, et il ouvre les murs." },
  tourmobile: { nom: "Tour roulante", forme: "point", machine: true, travail: 16, rayon: 7, solidite: 26000, bois: true, oeil: 16, avance: 0.3, pont: 30, tir: { arme: "fleches", portee: 120, touche: 0.5, trouble: 0.004, cadence: 9 }, texte: "Quinze mètres de haut. Quand elle touche le mur, elle baisse un pont et le mur ne sert plus." },
};

/** Ce qu'un camp peut placer selon la situation. */
export const TROUSSES = {
  campagne: ["fosse", "barricade", "palissade", "lys", "tour", "scorpion"],
  siege: ["fosse", "barricade", "palissade", "rempart", "lys", "tour", "scorpion", "baliste", "belier", "tourmobile"],
  defense: ["fosse", "barricade", "palissade", "rempart", "lys", "tour", "scorpion", "baliste"],
};

/** Une ligne devient des tronçons ; le reste, une seule pièce. */
export function construire(type, camp, [a, b] = [], plus = {}) {
  const m = OUVRAGES[type];
  if (m.forme !== "ligne") return [{ type, camp, x: a[0], y: a[1], r: m.rayon, solidite: m.solidite, debout: true, recharge: 0, ...plus }];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / TRONCON));
  return Array.from({ length: n }, (_, i) => {
    const p = (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], [x1, y1] = p(i), [x2, y2] = p(i + 1);
    return { type, camp, x1, y1, x2, y2, x: (x1 + x2) / 2, y: (y1 + y2) / 2, solidite: m.solidite, debout: true, ...plus };
  });
}
/** Un fort : quatre côtés de palissade, un fossé devant, une tour au milieu. */
export function construireFort(camp, x, y, cote = 90, mur = "palissade") {
  const c = cote / 2, coins = [[x - c, y - c], [x + c, y - c], [x + c, y + c], [x - c, y + c]];
  return [...coins.flatMap((p, i) => construire(mur, camp, [p, coins[(i + 1) % 4]])), ...construire("tour", camp, [[x, y]])];
}
export const travailDe = (type, points = []) => {
  const m = OUVRAGES[type];
  return m.forme === "ligne" ? m.travail * Math.max(1, Math.round(Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]) / TRONCON)) : m.travail;
};

/** Le jeu numérote les ouvrages une fois pour toutes : la même bataille, rejouée, donne les mêmes. */
export const numeroter = (liste) => liste.map((o, i) => ({ recharge: 0, ...o, id: `o${i}`, max: Number.isFinite(o.solidite) ? o.solidite : 1 }));

// ---------- Géométrie ----------
/** Distance d'un point à un tronçon, et le point le plus proche dessus. */
export function versSegment(x, y, o) {
  const dx = o.x2 - o.x1, dy = o.y2 - o.y1, l2 = dx * dx + dy * dy || 1, k = borner(((x - o.x1) * dx + (y - o.y1) * dy) / l2, 0, 1);
  const px = o.x1 + dx * k, py = o.y1 + dy * k, ex = x - px, ey = y - py;
  return { d: Math.sqrt(ex * ex + ey * ey), px, py, k };
}
const cote = (x, y, o) => (o.x2 - o.x1) * (y - o.y1) - (o.y2 - o.y1) * (x - o.x1);
export function croise(ax, ay, bx, by, o) {
  if ((cote(ax, ay, o) > 0) === (cote(bx, by, o) > 0)) return false;
  const l = { x1: ax, y1: ay, x2: bx, y2: by };
  return (cote(o.x1, o.y1, l) > 0) !== (cote(o.x2, o.y2, l) > 0);
}
const bloquant = (o) => o.debout && OUVRAGES[o.type].bloque;

/** Ce que les ouvrages ajoutent au monde : questions que se posent le mouvement et le combat. */
export function creerObstacles(ouvrages = []) {
  const murs = ouvrages.filter((o) => OUVRAGES[o.type].bloque), fosses = ouvrages.filter((o) => o.type === "fosse"), pieges = ouvrages.filter((o) => o.type === "lys");
  return {
    ouvrages,
    /** Un ouvrage debout entre ces deux troupes ? Celui de l'un des deux, pas un mur oublié. */
    entre: (a, b) => murs.find((o) => bloquant(o) && Math.abs(o.x - a.x) + Math.abs(o.y - a.y) < 320 && croise(a.x, a.y, b.x, b.y, o)) ?? null,
    /** Le fossé où pataugent les hommes de cette troupe, ou null. */
    fosse: (x, y) => fosses.find((o) => (o.comble ?? 0) < 1 && Math.abs(o.x - x) < 30 && Math.abs(o.y - y) < 30 && versSegment(x, y, o).d < 5) ?? null,
    piege: (u) => pieges.find((o) => o.debout && o.camp !== u.camp && distance(u, o) < o.r + Math.min(u.front, 60) * 0.35) ?? null,
    murs,
  };
}

/** Après un pas : ceux qui butent sur un ouvrage ennemi s'arrêtent dessus et commencent à l'ouvrir. */
export function buter(u, monde, dt, noter, tour) {
  u.bute = null;
  if (!monde.murs?.length || u.perdue) return;
  const f = fiche(u);
  for (const o of monde.murs) {
    if (!o.debout || (o.camp === u.camp && !u.fuite) || Math.abs(o.x - u.x) > 45 || Math.abs(o.y - u.y) > 45) continue;
    const m = OUVRAGES[o.type];
    if (m.legers && !f.serree && !f.montee) { u.vitesse = Math.min(u.vitesse, 0.6); continue; }
    // Les siens, quand ils fuient, se pressent aux portes : on passe, mais mal.
    if (o.camp === u.camp) { u.vitesse = Math.min(u.vitesse, 0.8); continue; }
    const epais = Math.min(u.profondeur, u.front) / 2 + 0.8, { d, px, py } = versSegment(u.x, u.y, o), passe = croise(u.px ?? u.x, u.py ?? u.y, u.x, u.y, o);
    if (d >= epais && !passe) continue;
    // Reposer la troupe du côté d'où elle venait.
    const ax = u.px ?? u.x, ay = u.py ?? u.y, s = cote(ax, ay, o) >= 0 ? 1 : -1, L = Math.hypot(o.x2 - o.x1, o.y2 - o.y1) || 1;
    const nx = (-(o.y2 - o.y1) / L) * s, ny = ((o.x2 - o.x1) / L) * s;
    const recul = passe ? epais : epais - d;
    if (passe) { u.x = px + nx * epais; u.y = py + ny * epais; } else { u.x += nx * Math.min(recul, 6 * dt); u.y += ny * Math.min(recul, 6 * dt); }
    if (u.vitesse > 0.3) u.vitesse = 0.3;
    if (!u.bute || o.solidite < u.bute.solidite) u.bute = o;
  }
  if (!u.bute || u.fuite || f.montee) return;
  // À coups de hache. Celui qu'on frappe en même temps travaille moins vite.
  const hommes = Math.min(u.effectif, (TRONCON / f.ecartFile) * 3) * (u.engage ? 0.35 : 1);
  abimer(u.bute, hommes * dt, noter, tour, u.camp);
}

export function abimer(o, degats, noter, tour) {
  if (!o.debout || !Number.isFinite(o.solidite)) return;
  o.solidite -= degats;
  if (o.solidite > 0) return;
  o.debout = false; o.solidite = 0;
  const m = OUVRAGES[o.type];
  noter(tour, { camp: o.camp, id: o.id, x: o.x, y: o.y }, m.bloque ? "breche" : "ruine", m.bloque ? `${m.nom} : une brèche est ouverte` : `${m.nom} : perdu`);
}

/** Les pièges : la première vague tombe dedans, la suivante marche sur ses morts. */
export function tomberDansLesPieges(u, monde, dt, { blesser, baisser, noter, tour, etat }) {
  if (u.perdue || u.vitesse < 0.15) return;
  const o = monde.piege?.(u);
  if (!o) return;
  const k = (fiche(u).montee ? 2 : 1) * borner(u.vitesse / 1.3, 0.4, 2.2), n = Math.min(u.effectif, 90) * 0.007 * k * dt;
  if (!o.vu) { o.vu = true; noter(tour, u, "piege", `${u.nom.charAt(0).toUpperCase()}${u.nom.slice(1)} : la terre s'ouvre sous leurs pieds`); }
  blesser(etat, u, n, [-Math.cos(u.cap), -Math.sin(u.cap)], tour, { faits: { tues: 0 } });
  baisser(u, "cohesion", 0.028 * k * dt); baisser(u, "moral", 0.0035 * k * dt);
  u.vitesse = Math.min(u.vitesse, fiche(u).marche * 0.6);
  o.solidite -= n / 45;
  if (o.solidite <= 0) o.debout = false;
}

/** Tours et machines : elles tirent, elles roulent, elles brûlent. */
export function vivreOuvrages(etat, dt, monde, tour, { blesser, baisser, noter, tirer }) {
  const debout = (u) => !u.fuite && !u.perdue;
  for (const o of etat.ouvrages ?? []) {
    if (!o.debout) continue;
    const m = OUVRAGES[o.type];
    if (m.forme !== "point") continue;
    // Des ennemis dessus : on y met le feu.
    for (const u of etat.unites) if (u.camp !== o.camp && debout(u) && !u.engage && distance(u, o) < o.r + Math.max(u.profondeur, 14) / 2 + 6 && !monde.entre(u, o)) abimer(o, Math.min(u.effectif, 120) * dt * 0.9, noter, tour, u.camp);
    if (!o.debout) continue;
    if (m.avance) rouler(o, m, etat, dt, monde, noter, tour);
    if (!m.tir) continue;
    o.recharge = Math.max(0, (o.recharge ?? 0) - dt);
    if (o.recharge) continue;
    // Contre un mur : c'est pour ça qu'on a traîné ces pierres jusqu'ici.
    if (m.tir.mur) {
      const mur = plusProche(o, monde.murs.filter((w) => w.debout && w.camp !== o.camp), m.tir.portee);
      if (mur && (OUVRAGES[mur.type].mur || !etat.unites.some((u) => u.camp !== o.camp && debout(u) && distance(u, o) < 200))) {
        o.recharge = m.tir.cadence * (0.9 + 0.2 * tirer(etat));
        abimer(mur, m.tir.mur * (0.7 + 0.6 * tirer(etat)), noter, tour, o.camp);
        tour.lancers.push({ t: tour.t, de: o.id, vers: mur.id, arme: m.tir.arme });
        continue;
      }
    }
    const cible = etat.unites.reduce((c, u) => { if (u.camp === o.camp || !debout(u)) return c; const d = distance(u, o); return d < m.tir.portee && d > (m.mini ?? 0) && (!c || d < c.d) && (!monde.voitPoint || monde.voitPoint(o.x, o.y, u.x, u.y, m.oeil ?? 3)) ? { u, d } : c; }, null);
    if (!cible) continue;
    o.recharge = m.tir.cadence * (0.85 + 0.3 * tirer(etat));
    const { u, d } = cible, n = m.tir.touche * (0.4 + 1.2 * tirer(etat)) * borner(u.effectif / 200, 0.3, 1.3) / fiche(u).protection * couvertPar(monde.entre(o, u), u);
    blesser(etat, u, n, [(o.x - u.x) / d, (o.y - u.y) / d], tour, { faits: { tues: 0 } });
    baisser(u, "cohesion", m.tir.trouble); baisser(u, "moral", m.tir.trouble * 0.6);
    tour.lancers.push({ t: tour.t, de: o.id, vers: u.id, arme: m.tir.arme });
  }
}
/** Ce qui passe encore quand un ouvrage est entre le tireur et sa cible : rien, ou presque, derrière une muraille. */
export const couvertPar = (mur, cible) => (mur && mur.camp === cible.camp ? 1 / OUVRAGES[mur.type].abri ** 2.4 : 1);
const plusProche = (o, liste, max) => liste.reduce((m, w) => { const d = distance(o, w); return d < max && (!m || d < m.d) ? { w, d } : m; }, null)?.w ?? null;

/** Le bélier et la tour roulante : lents, aveugles, et rien sans des bras pour pousser. */
function rouler(o, m, etat, dt, monde, noter, tour) {
  const but = o.vise && monde.murs.find((w) => w.id === o.vise && w.debout) || plusProche(o, monde.murs.filter((w) => w.debout && w.camp !== o.camp), 900);
  if (!but) return;
  const { d, px, py } = versSegment(o.x, o.y, but), pousseurs = etat.unites.some((u) => u.camp === o.camp && !u.fuite && !u.perdue && !fiche(u).montee && !(u.engage?.cote === "dos") && distance(u, o) < 60 + u.front / 3);
  if (!pousseurs) return;
  if (d > o.r + 1) {
    const f = monde.fosse(o.x + ((px - o.x) / d) * 5, o.y + ((py - o.y) / d) * 5);
    if (f) { f.comble = Math.min(1, (f.comble ?? 0) + dt / 150); return; } // fascines et terre, sous les flèches
    o.x += ((px - o.x) / d) * m.avance * dt; o.y += ((py - o.y) / d) * m.avance * dt; o.cap = Math.atan2(py - o.y, px - o.x);
    return;
  }
  if (m.frappe) return abimer(but, m.frappe * dt, noter, tour, o.camp);
  o.pont = (o.pont ?? 0) + dt;
  if (o.pont >= m.pont) { but.pris = true; but.debout = false; noter(tour, { camp: but.camp, id: but.id, x: but.x, y: but.y }, "breche", "La tour a baissé son pont : le mur est pris"); o.pont = 0; o.vise = null; o.posee = true; }
}

// ---------- Trouver son chemin entre les murs ----------
const PAS = 25, COLS = 64, RANGS = 40;
/**
 * Un chemin qui évite les ouvrages ennemis debout. Rend une liste de points, ou null s'il n'y en a pas
 * d'assez court. Une grille grossière suffit : la troupe finit au contact de toute façon.
 */
export function contournerMurs(monde, camp, de, vers, max = 2.4) {
  const murs = monde.murs.filter((o) => o.debout && o.camp !== camp);
  if (!murs.some((o) => croise(de.x, de.y, vers.x, vers.y, o))) return [[vers.x, vers.y]];
  const N = COLS * RANGS, cout = new Float32Array(N).fill(Infinity), venu = new Int16Array(N).fill(-1), fait = new Uint8Array(N), dur = new Uint8Array(N);
  for (const o of murs) for (let k = 0; k <= 1; k += 0.25) {
    const c = Math.floor((o.x1 + (o.x2 - o.x1) * k) / PAS), r = Math.floor((o.y1 + (o.y2 - o.y1) * k) / PAS);
    if (c >= 0 && r >= 0 && c < COLS && r < RANGS) dur[r * COLS + c] = 1;
  }
  const index = (p) => borner(Math.floor(p.y / PAS), 0, RANGS - 1) * COLS + borner(Math.floor(p.x / PAS), 0, COLS - 1), but = index(vers), debut = index(de);
  const direct = Math.hypot(vers.x - de.x, vers.y - de.y) / PAS, file = [debut];
  cout[debut] = 0; dur[debut] = 0;
  const h = (i) => Math.hypot((i % COLS) - (but % COLS), Math.floor(i / COLS) - Math.floor(but / COLS));
  while (file.length) {
    let m = 0;
    for (let k = 1; k < file.length; k++) if (cout[file[k]] + h(file[k]) < cout[file[m]] + h(file[m])) m = k;
    const i = file[m]; file[m] = file[file.length - 1]; file.pop();
    if (i === but) break;
    if (fait[i]) continue;
    fait[i] = 1;
    if (cout[i] + h(i) > direct * max + 6) return null;
    const c = i % COLS, r = Math.floor(i / COLS);
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const c2 = c + dc, r2 = r + dr, j = r2 * COLS + c2;
      if ((!dc && !dr) || c2 < 1 || r2 < 1 || c2 >= COLS - 1 || r2 >= RANGS - 1 || dur[j] || fait[j]) continue;
      const v = cout[i] + (dc && dr ? 1.42 : 1);
      if (v < cout[j]) { cout[j] = v; venu[j] = i; file.push(j); }
    }
  }
  if (venu[but] < 0) return null;
  const points = [];
  for (let i = but; i !== debut && i >= 0; i = venu[i]) points.unshift([(i % COLS + 0.5) * PAS, (Math.floor(i / COLS) + 0.5) * PAS]);
  // Ne garder que les coudes.
  const sortie = [];
  let depuis = [de.x, de.y];
  for (let k = 0; k < points.length - 1; k++) if (murs.some((o) => croise(depuis[0], depuis[1], points[k + 1][0], points[k + 1][1], o))) { sortie.push(points[k]); depuis = points[k]; }
  return [...sortie, [vers.x, vers.y]];
}
