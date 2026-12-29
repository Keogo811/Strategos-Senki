// Déplacer et tourner des formations. Une ligne d'hommes pivote : l'aile extérieure
// doit marcher tout l'arc, donc une ligne longue tourne lentement.

import { angleCourt, borner, distance } from "./geometrie.js";
import { TYPES, disques } from "./unites.js";
import { LARGEUR, HAUTEUR } from "./relief.js";

const DUREE_DEMI_TOUR = 6; // chaque homme se retourne sur place
const MARGE_CONTACT = 1.5; // à cette distance, les lances se touchent

/** Point que l'unité cherche à rejoindre, ou null. */
function objectif(u, monde) {
  const o = u.ordre;
  if (o.cible != null) {
    const c = monde.trouver(o.cible);
    return c ? { x: c.x, y: c.y, dernier: false } : null;
  }
  if (o.suivre != null) {
    const c = monde.trouver(o.suivre);
    if (!c) return null;
    const recul = (c.profondeur + u.profondeur) / 2 + 10;
    return { x: c.x - Math.cos(c.cap) * recul, y: c.y - Math.sin(c.cap) * recul, dernier: true, cap: c.cap };
  }
  if (!o.chemin) return null;
  while (o.etape < o.chemin.length - 1) {
    const [x, y] = o.chemin[o.etape];
    if (distance(u, { x, y }) > 7) break;
    o.etape++;
  }
  const [x, y] = o.chemin[o.etape];
  return { x, y, dernier: o.etape === o.chemin.length - 1 };
}

function allure(u, o, restant) {
  const t = TYPES[u.type];
  if (o.type === "replier") return t.marche * 0.65;
  if (o.type !== "charger") return t.marche;
  // Contre une cible, on ne court qu'à la fin : courir trop tôt épuise et désordonne.
  if (o.cible != null && restant > (t.montee ? 170 : 70)) return t.marche;
  return t.course;
}

/** Tourne vers un cap. Renvoie l'écart qui reste. */
function pivoter(u, cap, dt) {
  const t = TYPES[u.type];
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

/** Fait avancer une unité pendant dt secondes, selon son ordre. */
export function bouger(u, dt, monde) {
  const t = TYPES[u.type];
  const o = u.ordre;
  const but = o && !o.fini && o.type !== "tenir" ? objectif(u, monde) : null;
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
  voulue *= avance * (monde.freinSol ? monde.freinSol(u, direction) : 1);
  const elan = t.elan * dt;
  u.vitesse += borner(voulue - u.vitesse, -elan * 3, elan);
  const pas = Math.min(u.vitesse * dt, restant);
  u.x = borner(u.x + Math.cos(direction) * pas, 15, LARGEUR - 15);
  u.y = borner(u.y + Math.sin(direction) * pas, 15, HAUTEUR - 15);
}

/**
 * Les corps ne se chevauchent pas. Entre alliés serrés, on s'écarte ; les troupes
 * dispersées laissent passer. Entre ennemis, on bloque, et on renvoie les contacts.
 */
export function separer(unites, dt) {
  const corps = unites.map((u) => ({ u, d: disques(u), serree: TYPES[u.type].serree }));
  const contacts = [];
  for (let i = 0; i < corps.length; i++) for (let j = i + 1; j < corps.length; j++) {
    const a = corps[i], b = corps[j];
    const ennemis = a.u.camp !== b.u.camp;
    if (!ennemis && !(a.serree && b.serree)) continue;
    const portee = (a.u.front + b.u.front) / 2 + 14;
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
    if (pire <= 0.05) continue;
    // Celle qui bouge cède plus que celle qui tient sa place.
    const wa = a.u.vitesse > 0.1 ? 3 : 1, wb = b.u.vitesse > 0.1 ? 3 : 1;
    const pousse = Math.min(pire, (ennemis ? 8 : 1.6) * dt);
    a.u.x -= px * pousse * wa / (wa + wb); a.u.y -= py * pousse * wa / (wa + wb);
    b.u.x += px * pousse * wb / (wa + wb); b.u.y += py * pousse * wb / (wa + wb);
  }
  return contacts;
}
