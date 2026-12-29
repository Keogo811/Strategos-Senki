// Petits calculs de position, partagés par le moteur et l'affichage.

export const borner = (v, min, max) => (v < min ? min : v > max ? max : v);

/** Ramène un angle entre -PI et PI. */
export function angleCourt(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

export function distance(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Un point de la carte, vu depuis l'unité : devant (+) ou derrière (-), droite (+) ou gauche (-). */
export function repereLocal(u, x, y) {
  const c = Math.cos(u.cap), s = Math.sin(u.cap), dx = x - u.x, dy = y - u.y;
  return { devant: dx * c + dy * s, droite: -dx * s + dy * c };
}

/** Le point est-il dans le rectangle de l'unité, élargi d'une marge en mètres ? */
export function toucheUnite(u, x, y, marge = 0) {
  const l = repereLocal(u, x, y);
  return Math.abs(l.devant) <= u.profondeur / 2 + marge && Math.abs(l.droite) <= u.front / 2 + marge;
}

/** Retire les points trop rapprochés d'un tracé à la main. */
export function simplifier(points, ecart = 12) {
  const garde = [points[0]];
  for (const p of points.slice(1)) {
    const d = garde[garde.length - 1];
    if ((p[0] - d[0]) ** 2 + (p[1] - d[1]) ** 2 >= ecart * ecart) garde.push(p);
  }
  const fin = points[points.length - 1], dernier = garde[garde.length - 1];
  if (fin !== dernier) garde.length > 1 ? (garde[garde.length - 1] = fin) : garde.push(fin);
  return garde;
}
