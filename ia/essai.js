// Une adversaire provisoire, qui sait au moins à quoi sert chaque troupe. La vraie Ia
// arrive à l'arc 9. Elle ne lit que les positions qu'elle voit : jamais les ordres d'Io.
import { angleCourt, distance } from "../moteur/geometrie.js";
import { fiche } from "../moteur/unites.js";

const proche = (u, liste) => liste.reduce((m, e) => (distance(u, e) < distance(u, m) ? e : m));

export function planifierEssai(etat, camp) {
  const ordres = new Map();
  const miennes = etat.unites.filter((u) => u.camp === camp && !u.fuite && !u.perdue);
  const ennemis = etat.unites.filter((u) => u.camp !== camp && !u.fuite && !u.perdue);
  if (!ennemis.length) {
    // Personne en vue : on avance droit devant, sans courir.
    for (const u of miennes) ordres.set(u.id, { type: "marcher", chemin: [[u.x + Math.cos(u.cap) * 140, u.y + Math.sin(u.cap) * 140]] });
    return ordres;
  }
  /** De combien de mètres v est devant u, dans la direction où regarde u. */
  const devance = (v, u) => Math.cos(u.cap) * (v.x - u.x) + Math.sin(u.cap) * (v.y - u.y);
  const pietons = ennemis.filter((e) => e.type === "lourde" || e.type === "archers");
  for (const u of miennes) {
    if (u.engage) continue;
    const { tir, intervalles } = fiche(u);
    if (u.type === "archers") {
      const c = proche(u, pietons.length ? pietons : ennemis), d = distance(u, c);
      // On ne quitte pas un mur de boucliers planté pour courir vers des lances.
      if (!u.coups || (d < 60 && c.engage)) ordres.set(u.id, { type: "charger", cible: c.id });
      else if (d > tir.portee * 0.8) ordres.set(u.id, { type: "marcher", chemin: [[u.x + ((c.x - u.x) / d) * (d - tir.portee * 0.75), u.y + ((c.y - u.y) / d) * (d - tir.portee * 0.75)]], cap: Math.atan2(c.y - u.y, c.x - u.x) });
      else ordres.set(u.id, { type: "tenir" });
    } else if (u.type === "legere" || (u.type === "cavalerie" && u.coups)) {
      ordres.set(u.id, { type: "harceler", cible: proche(u, ennemis).id });
    } else if (u.type === "cavalerie") {
      const cavaliers = ennemis.filter((e) => e.type === "cavalerie");
      const c = proche(u, cavaliers.length ? cavaliers : ennemis), d = distance(u, c);
      const deCote = Math.abs(angleCourt(Math.atan2(u.y - c.y, u.x - c.x) - c.cap)) > 1.1;
      if (c.type === "cavalerie" || c.type === "legere" || deCote) ordres.set(u.id, { type: d < 380 ? "charger" : "marcher", cible: c.id });
      else {
        // De face, des lances en ordre arrêtent les chevaux : on contourne.
        const cote = Math.sign(-Math.sin(c.cap) * (u.x - c.x) + Math.cos(c.cap) * (u.y - c.y)) || 1;
        const point = (av, dr) => [c.x + Math.cos(c.cap) * av - Math.sin(c.cap) * dr, c.y + Math.sin(c.cap) * av + Math.cos(c.cap) * dr];
        ordres.set(u.id, { type: "marcher", chemin: [point(20, cote * 130), point(-90, cote * 90)] });
      }
    } else {
      // Une deuxième ligne suit la première et garde ses forces.
      const premiere = intervalles && miennes.filter((v) => v !== u && v.type === "lourde" && !v.ordre?.releve && devance(v, u) > 30 && distance(u, v) < 170);
      if (premiere?.length) { ordres.set(u.id, { type: "marcher", suivre: proche(u, premiere).id }); continue; }
      const c = proche(u, pietons.length ? pietons : ennemis);
      ordres.set(u.id, { type: distance(u, c) < 190 ? "charger" : "marcher", cible: c.id });
    }
  }
  return ordres;
}
