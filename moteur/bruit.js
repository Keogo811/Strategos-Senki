// Hasard contrôlé : la même graine donne toujours la même carte.
// Seulement + - * / et des entiers, pour obtenir les mêmes nombres
// dans le navigateur et sous Node.

/** Nombre entre 0 et 1, fixé par une case (ix, iy) et une graine. */
export function hasardCase(ix, iy, graine) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(graine, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/** Suite de nombres entre 0 et 1 (algorithme mulberry32). */
export function suiteHasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const adoucir = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** Bruit lisse, entre -1 et 1. */
export function bruit(x, y, graine) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const u = adoucir(x - ix), v = adoucir(y - iy);
  const a = hasardCase(ix, iy, graine), b = hasardCase(ix + 1, iy, graine);
  const c = hasardCase(ix, iy + 1, graine), d = hasardCase(ix + 1, iy + 1, graine);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

/** Plusieurs bruits superposés : de grandes formes, puis des détails. */
export function bruitCouches(x, y, graine, couches = 4) {
  let somme = 0, force = 0.5, echelle = 1;
  for (let i = 0; i < couches; i++) {
    somme += force * bruit(x * echelle, y * echelle, graine + i * 101);
    force *= 0.5;
    echelle *= 2.03;
  }
  return somme;
}
