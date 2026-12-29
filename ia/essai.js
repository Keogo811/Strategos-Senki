// Une adversaire provisoire, pour avoir quelqu'un en face avant l'arc 9.
// Elle ne lit que les positions : jamais les ordres d'Io.
import { distance } from "../moteur/geometrie.js";

export function planifierEssai(etat, camp) {
  const ordres = new Map();
  const actives = etat.unites.filter((u) => u.camp === camp && !u.fuite);
  const ennemis = etat.unites.filter((u) => u.camp !== camp && !u.fuite);
  if (!ennemis.length) {
    // Personne en vue : on avance droit devant, sans courir.
    for (const u of actives) ordres.set(u.id, { type: "marcher", chemin: [[u.x + Math.cos(u.cap) * 140, u.y + Math.sin(u.cap) * 140]] });
    return ordres;
  }
  const proche = (u, liste) => liste.reduce((m, e) => (distance(u, e) < distance(u, m) ? e : m));

  for (const u of actives) {
    const lourdes = ennemis.filter((e) => e.type === "lourde");
    if (u.type === "cavalerie") {
      const cavaliers = ennemis.filter((e) => e.type === "cavalerie");
      const cible = proche(u, cavaliers.length ? cavaliers : ennemis);
      ordres.set(u.id, { type: distance(u, cible) < 380 ? "charger" : "marcher", cible: cible.id });
    } else if (u.type === "legere") {
      ordres.set(u.id, { type: "harceler", cible: proche(u, ennemis).id });
    } else {
      const cible = proche(u, lourdes.length ? lourdes : ennemis);
      ordres.set(u.id, { type: distance(u, cible) < 190 ? "charger" : "marcher", cible: cible.id });
    }
  }
  return ordres;
}
