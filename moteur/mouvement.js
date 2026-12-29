// Déplacer et tourner des formations. Une ligne d'hommes pivote : l'aile extérieure
// doit marcher tout l'arc, donc une ligne longue tourne lentement.

import { angleCourt, borner, distance } from "./geometrie.js";
import { fiche, disques, epaisseur, mesurer } from "./unites.js";
import { LARGEUR, HAUTEUR } from "./relief.js";

const DUREE_DEMI_TOUR = 6; // chaque homme se retourne sur place
const MARGE_CONTACT = 1.5; // à cette distance, les lances se touchent

/** Où était l'autre au début de cet instant : sinon, qui bouge en premier voit l'autre plus loin. */
const place = (v) => ({ x: v.px ?? v.x, y: v.py ?? v.y });

/** Point que l'unité cherche à rejoindre, ou null. */
function objectif(u, monde) {
  const o = u.ordre;
  if (o.cible != null) {
    const c = monde.trouver(o.cible);
    // Cible cachée : on marche vers l'endroit où on l'a vue pour la dernière fois.
    if (o.perdue && o.vue) return { x: o.vue[0], y: o.vue[1], dernier: true };
    // On ne court pas après des fuyards, sauf si l'ordre était de charger.
    return c && !c.perdue && (!c.fuite || o.type === "charger") ? { ...place(c), dernier: false } : null;
  }
  if (o.suivre != null) {
    const c = monde.trouver(o.suivre);
    if (!c || c.fuite || c.perdue) return null;
    const recul = (c.profondeur + u.profondeur) / 2 + 10;
    return { x: place(c).x - Math.cos(c.cap) * recul, y: place(c).y - Math.sin(c.cap) * recul, dernier: true, cap: c.cap };
  }
  if (!o.chemin) return null;
  while (o.etape < o.chemin.length - 1) {
    const [x, y] = o.chemin[o.etape];
    if (distance(u, { x, y }) > 7) break;
    o.etape++;
  }
  const [x, y] = o.chemin[o.etape];
  // La dérive des hoplites déplace peu à peu tout leur chemin vers leur droite.
  const d = o.decale ?? 0;
  return { x: x - Math.sin(u.cap) * d, y: y + Math.cos(u.cap) * d, dernier: o.etape === o.chemin.length - 1 };
}

function allure(u, o, restant) {
  const t = fiche(u);
  if (o.type === "esquiver") return t.course;
  if (o.type === "replier") return t.marche * 0.65;
  if (o.type !== "charger") return t.marche;
  // Contre une cible, on ne court qu'à la fin : courir trop tôt épuise et désordonne.
  if (o.cible != null && restant > (t.montee ? 170 : 70)) return t.marche;
  return t.course;
}

/** Tourne vers un cap. Renvoie l'écart qui reste. */
function pivoter(u, cap, dt) {
  const t = fiche(u);
  const ecart = angleCourt(cap - u.cap);
  if (Math.abs(ecart) > 2.3) {
    u.demiTour += dt;
    if (u.demiTour >= DUREE_DEMI_TOUR) { u.cap = angleCourt(u.cap + Math.PI); u.demiTour = 0; }
    return ecart;
  }
  u.demiTour = 0;
  const vitesse = (t.serree ? 1 : 1.8) * (t.marche * 1.15) / Math.max(u.front / 2, 6);
  u.cap = angleCourt(u.cap + borner(ecart, -vitesse * dt, vitesse * dt));
  return ecart;
}

const DIRECTIONS = 24;
// Mètres : jusqu'où l'on cherche une sortie, la demi-largeur d'une foule qui passe, et de combien
// un poursuivant entre dans la foule.
export const ISSUE = { vue: 150, passage: 10, bord: 2 };

/** Les ennemis debout autour de cette troupe, en disques. Personne ne traverse leur ligne. */
function mur(u, monde) {
  const l = [];
  for (const v of monde.unites) {
    if (v.camp === u.camp || v.fuite || v.perdue) continue;
    const p = place(v);
    if (Math.abs(p.x - u.x) + Math.abs(p.y - u.y) > ISSUE.vue * 1.5 + v.front) continue;
    for (const d of disques({ ...v, x: p.x, y: p.y })) l.push([d.x - u.x, d.y - u.y, d.r + ISSUE.passage]);
  }
  return l;
}

/** Dans chaque direction, combien de mètres avant de buter sur une ligne ennemie. */
function degagements(obstacles, eau) {
  return Array.from({ length: DIRECTIONS }, (_, k) => {
    const a = (k / DIRECTIONS) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    let libre = ISSUE.vue;
    // Un lac ou la mer ferme la poche aussi bien qu'une ligne d'hommes (Trasimène).
    if (eau) for (let d = 30; d < ISSUE.vue; d += 30) if (eau(c * d, s * d)) { libre = d; break; }
    for (const [x, y, r] of obstacles) {
      const devant = x * c + y * s, cote = Math.abs(-x * s + y * c);
      if (devant > 0 && cote < r) libre = Math.min(libre, Math.max(0, devant - Math.sqrt(r * r - cote * cote)));
    }
    return libre;
  });
}

/** Une eau où l'on se noie, vue depuis cette troupe. Une rivière ralentit, un lac arrête. */
const eauDe = (u, monde) => (monde.relief?.carte?.lac ? (dx, dy) => monde.relief.bordEau(u.x + dx, u.y + dy) < -4 : null);

/** Cette troupe est-elle enfermée ? Vrai si aucune direction ne mène dehors. */
export function encerclee(u, monde) {
  const o = mur(u, monde);
  return o.length > 0 && degagements(o, eauDe(u, monde)).every((d) => d < ISSUE.vue);
}

/** En fuite, on court vers la trouée qui mène chez soi. S'il n'y en a pas, on est pris dans la poche. */
function fuir(u, dt, monde) {
  const [fx, fy] = monde.places?.[u.camp].fuite ?? [u.camp === "io" ? -1 : 1, 0];
  let dx = 0.6 * fx, dy = 0.6 * fy;
  for (const v of monde.unites) {
    if (v.camp === u.camp || v.fuite || v.perdue) continue;
    const p = place(v), d = Math.max(distance(u, p), 15);
    if (d > 260) continue;
    dx += ((u.x - p.x) / d) * (45 / d); dy += ((u.y - p.y) / d) * (45 / d);
  }
  // Un camp debout attire les fuyards : c'est là qu'on se retrouve. Sauf si l'ennemi y est déjà.
  const camp = monde.camps?.[u.camp];
  if (camp && !camp.pris && !monde.unites.some((v) => v.camp !== u.camp && !v.fuite && !v.perdue && distance(camp, place(v)) < 190)) {
    const d = distance(u, camp);
    if (d < 45) { u.vitesse = Math.max(0, u.vitesse - 1.5 * dt); return; }
    dx += (1.1 * (camp.x - u.x)) / d; dy += (1.1 * (camp.y - u.y)) / d;
  }
  // Chacun se retourne sur place : la ligne ne pivote pas d'un bloc, elle se défait là où elle est.
  if (!u.depuisFuite) u.axe = u.cap;
  const obstacles = mur(u, monde);
  let direction = Math.atan2(dy, dx), porte = DIRECTIONS, large = ISSUE.vue;
  u.cerne = false;
  if (obstacles.length) {
    const libres = degagements(obstacles, eauDe(u, monde)), max = large = Math.max(...libres);
    porte = libres.filter((d) => d >= ISSUE.vue).length;
    u.cerne = porte === 0;
    // Une sortie en vue : la plus proche de l'envie de rentrer. Sinon, l'endroit le plus loin des lances.
    let note = -Infinity, choix = direction;
    for (let k = 0; k < DIRECTIONS; k++) {
      if (libres[k] < max - 1) continue;
      const a = angleCourt((k / DIRECTIONS) * 2 * Math.PI), n = Math.cos(a - direction) + (u.issue != null && Math.abs(angleCourt(a - u.issue)) < 0.4 ? 0.3 : 0);
      if (n > note) { note = n; choix = a; }
    }
    direction = u.issue = choix;
  }
  u.cap = angleCourt(u.cap + borner(angleCourt(direction - u.cap), -1.2 * dt, 1.2 * dt));
  // Au début, la foule se gêne : il faut se retourner et pousser ceux de derrière. Plus elle est
  // profonde, plus c'est long. C'est là que les poursuivants font le plus de morts.
  u.depuisFuite = (u.depuisFuite ?? 0) + dt;
  // Ensuite, sans bouclier, on court plus vite que des hommes en armes : seuls les chevaux et les légers rattrapent.
  const leger = u.type === "legere" || u.type === "cavalerie", cohue = leger ? 1 : u.depuisFuite < 10 + 20 * epaisseur(u) ? 0.72 : 1.2;
  // Une porte étroite, et tout le monde pousse : on n'avance presque plus. Sans porte, on se serre
  // les uns contre les autres : moins il reste de place, moins on bouge.
  const goulot = u.cerne ? borner(large / 150, 0.02, 0.35) : porte <= 3 ? 0.55 : porte <= 6 ? 0.8 : Infinity;
  const voulue = fiche(u).course * 0.95 * Math.min(cohue, goulot) * (1 - 0.4 * u.fatigue) * (monde.freinSol ? monde.freinSol(u, direction) : 1);
  u.vitesse += borner(voulue - u.vitesse, -2 * dt, 1.2 * dt);
  let px = Math.cos(direction) * u.vitesse * dt, py = Math.sin(direction) * u.vitesse * dt;
  // On ne passe pas à travers des hommes debout : la foule bute, et glisse le long de leur ligne.
  for (const [x, y, r] of obstacles) {
    const n = Math.sqrt(x * x + y * y) || 1, vers = (px * x + py * y) / n;
    if (vers > 0 && n - vers < r) { px -= (x / n) * vers; py -= (y / n) * vers; }
  }
  u.x = borner(u.x + px, 15, LARGEUR - 15);
  u.y = borner(u.y + py, 15, HAUTEUR - 15);
  mesurer(u);
}

/** Harceler : rester à portée de javelot, et s'esquiver quand une ligne approche. */
function harceler(u, monde) {
  const portee = fiche(u).tir?.portee ?? 0;
  let menace = null, min = Infinity;
  for (const v of monde.unites) {
    if (v.camp === u.camp || v.fuite || v.perdue) continue;
    const p = place(v), d = distance(u, p) - (u.profondeur + v.profondeur) / 2;
    if (d < min) { min = d; menace = p; }
  }
  if (!menace) return null;
  const fuiteDe = (d) => {
    const n = distance(u, menace) || 1;
    return { x: borner(u.x + ((u.x - menace.x) / n) * d, 20, LARGEUR - 20), y: borner(u.y + ((u.y - menace.y) / n) * d, 20, HAUTEUR - 20), dernier: false };
  };
  if (min < 15 || (!u.coups && min < 70)) return { but: fuiteDe(60), type: "esquiver" };
  if (min < portee * 0.85 && u.coups) return { but: null };
  return null;
}

/** Fait avancer une unité pendant dt secondes, selon son ordre. */
export function bouger(u, dt, monde) {
  const t = fiche(u);
  if (u.perdue) return;
  if (u.fuite) return fuir(u, dt, monde);
  if (u.engage && !(u.ordre?.type === "replier" && u.engage.cote === "front")) {
    // Au contact, on ne manœuvre plus. Une ligne peut seulement s'aligner sur celui d'en face.
    if (u.engage.cote === "front") pivoter(u, Math.atan2(u.engage.dy, u.engage.dx), dt * 0.35);
    return;
  }
  let o = u.ordre;
  let but = o && !o.fini && o.type !== "tenir" ? objectif(u, monde) : null;
  if (o?.type === "harceler" && !o.fini) {
    const h = harceler(u, monde);
    if (h) { but = h.but; o = { ...o, type: h.type ?? o.type, chemin: null, cap: null }; }
  }
  if (o?.elan != null && (o.elan -= dt) <= 0) { u.ordre = null; return; }
  if (!but) {
    u.vitesse = Math.max(0, u.vitesse - t.elan * dt * 2);
    if (o && !o.fini && o.cap != null) {
      if (Math.abs(pivoter(u, o.cap, dt)) < 0.01) o.fini = true;
    }
    return;
  }

  const restant = distance(u, but);
  const arrive = but.dernier && restant < 1.5;
  if (arrive) {
    u.vitesse = 0;
    if (o.suivre != null) pivoter(u, but.cap, dt);
    else if (o.cap == null || Math.abs(pivoter(u, o.cap, dt)) < 0.01) o.fini = true;
    return;
  }

  const direction = Math.atan2(but.y - u.y, but.x - u.x);
  let voulue = allure(u, o, restant), avance = 1;
  const petitPas = but.dernier && restant < 14;
  if (petitPas) {
    // Un ajustement de quelques mètres se fait en pas chassés, sans tourner la ligne.
    voulue = t.marche * 0.45;
  } else {
    const face = o.type === "replier" ? direction + Math.PI : direction;
    const ecart = pivoter(u, face, dt);
    avance = Math.max(0, Math.cos(ecart));
    avance *= avance;
  }
  voulue *= avance * (1 - 0.4 * (u.fatigue ?? 0)) * (monde.freinSol ? monde.freinSol(u, direction) : 1);
  const elan = t.elan * dt;
  u.vitesse += borner(voulue - u.vitesse, -elan * 3, elan);
  const pas = Math.min(u.vitesse * dt, restant);
  if (t.derive && !petitPas && u.ordre?.chemin && o.type !== "replier") u.ordre.decale = (u.ordre.decale ?? 0) + t.derive * pas;
  u.x = borner(u.x + Math.cos(direction) * pas, 15, LARGEUR - 15);
  u.y = borner(u.y + Math.sin(direction) * pas, 15, HAUTEUR - 15);
}

/**
 * Les corps ne se chevauchent pas. Entre alliés serrés, on s'écarte ; les troupes
 * dispersées laissent passer. Entre ennemis, on bloque, et on renvoie les contacts.
 */
export function separer(unites, dt) {
  const chassee = (o) => (o?.type === "charger" && !o.fini && unites.some((v) => v.id === o.cible && v.fuite) ? o.cible : null);
  const corps = unites.filter((u) => !u.perdue).map((u) => ({ u, d: disques(u), serree: fiche(u).serree, ouvre: fiche(u).intervalles, passe: Boolean(u.ordre?.releve), proie: chassee(u.ordre) }));
  const contacts = [];
  for (let i = 0; i < corps.length; i++) for (let j = i + 1; j < corps.length; j++) {
    const a = corps[i], b = corps[j];
    const ennemis = a.u.camp !== b.u.camp;
    const fuite = a.u.fuite || b.u.fuite;
    if (!ennemis && (fuite || !(a.serree && b.serree))) continue;
    // Autour de la même proie, on serre le cercle : les bouts de lignes se mêlent au lieu de s'écarter.
    if (!ennemis && a.proie != null && a.proie === b.proie) continue;
    // La relève romaine : une ligne se retire par les intervalles de la suivante.
    if (!ennemis && a.ouvre && b.ouvre && (a.passe || b.passe)) continue;
    const portee = (Math.max(a.u.front, a.u.profondeur) + Math.max(b.u.front, b.u.profondeur)) / 2 + 14;
    if (Math.abs(a.u.x - b.u.x) > portee || Math.abs(a.u.y - b.u.y) > portee) continue;
    let px = 0, py = 0, pire = 0;
    const touches = [];
    for (const p of a.d) for (const q of b.d) {
      const dx = q.x - p.x, dy = q.y - p.y, n = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const trop = p.r + q.r - n;
      if (ennemis && trop > -MARGE_CONTACT) touches.push({ dx: dx / n, dy: dy / n, x: p.x + dx / 2, y: p.y + dy / 2, trop });
      if (trop > pire) { pire = trop; px = dx / n; py = dy / n; }
    }
    if (touches.length) contacts.push({ a: a.u, b: b.u, touches });
    if (ennemis && fuite) {
      // On taille dans le bord de la foule, on ne se tient pas en son milieu : le poursuivant
      // reste du côté d'où il vient, et l'ouverture, s'il y en a une, reste une ouverture.
      const [foule, chasseur] = a.u.fuite ? [a.u, b.u] : [b.u, a.u], trop = Math.min(pire - ISSUE.bord, 12 * dt);
      if (trop > 0 && !chasseur.fuite && chasseur.ordre?.type === "charger") {
        const n = distance(foule, chasseur) || 1, rx = (chasseur.x - foule.x) / n - 0.5 * Math.cos(chasseur.cap), ry = (chasseur.y - foule.y) / n - 0.5 * Math.sin(chasseur.cap), m = Math.sqrt(rx * rx + ry * ry) || 1;
        chasseur.x += (rx / m) * trop; chasseur.y += (ry / m) * trop;
      }
      continue;
    }
    if (pire <= 0.05 || fuite) continue;
    // Celle qui bouge cède plus que celle qui tient sa place.
    const wa = a.u.vitesse > 0.1 ? 3 : 1, wb = b.u.vitesse > 0.1 ? 3 : 1;
    const pousse = Math.min(pire, (ennemis ? 8 : 1.6) * dt);
    a.u.x -= px * pousse * wa / (wa + wb); a.u.y -= py * pousse * wa / (wa + wb);
    b.u.x += px * pousse * wb / (wa + wb); b.u.y += py * pousse * wb / (wa + wb);
  }
  return contacts;
}
