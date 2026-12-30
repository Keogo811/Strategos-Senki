// Les moments : ce qui n'arrive qu'une fois, dans une seule bataille, et que les livres racontent encore.
// Ce ne sont pas des pouvoirs. Chacun appartient à une bataille précise, attend une situation, dure
// quelques minutes et cite sa source. Hors des batailles historiques et des campagnes, il n'y en a pas.

import { distance } from "./geometrie.js";
import { fiche } from "./unites.js";

const valide = (u) => !u.fuite && !u.perdue;

/** Les situations. Toutes les conditions données doivent être vraies en même temps. */
const QUAND = {
  apres: (v, e) => e.temps + e.t >= v,                      // secondes depuis le début
  avant: (v, e) => e.temps + e.t < v,
  distance: (v, e, miens, autres) => miens.some((u) => valide(u) && autres.some((w) => valide(w) && distance(u, w) < v)),
  charge: (v, e, miens) => miens.filter((u) => valide(u) && u.ordre?.type === "charger" && u.vitesse > 1.4).length >= v,
  engages: (v, e, miens) => miens.filter((u) => valide(u) && u.engage).length >= v,
  fuites: (v, e, miens) => miens.filter((u) => u.fuite || u.perdue).length >= v,
  fuitesEnnemies: (v, e, miens, autres) => autres.filter((u) => u.fuite || u.perdue).length >= v,
  chefs: (v, e, miens, autres) => { const a = miens.find((u) => u.general && valide(u)), b = autres.find((u) => u.general && valide(u)); return Boolean(a && b && distance(a, b) < v); },
  fuitesMax: (v, e, miens) => miens.filter((u) => (u.fuite || u.perdue) && !u.attendu).length <= v,
  chef: (v, e, miens) => miens.some((u) => u.general && valide(u) && (v === "engage" ? u.engage : true)),
  troupe: (v, e, miens) => miens.some((u) => u.id.endsWith(`-${v}`) && valide(u)),
  troupeEngagee: (v, e, miens) => miens.some((u) => u.id.endsWith(`-${v}`) && valide(u) && u.engage),
  // Telle troupe, au contact de telle sorte d'ennemis.
  troupeContre: ([c, sorte], e, miens, autres) => { const u = miens.find((x) => x.id.endsWith(`-${c}`) && valide(x) && x.engage); return Boolean(u && choisir(autres, sorte).some((w) => valide(w) && distance(u, w) < 45 + (u.front + w.front) / 4)); },
  // Telle troupe des miens, à moins de tant de mètres de telle troupe d'en face.
  pres: ([a, b, d], e, miens, autres) => { const u = miens.find((x) => x.id.endsWith(`-${a}`) && valide(x)), w = autres.find((x) => x.id.endsWith(`-${b}`) && valide(x)); return Boolean(u && w && distance(u, w) < d); },
  // Telle troupe d'en face est entrée dans ce rectangle.
  chezMoi: ([b, [x0, y0, x1, y1]], e, miens, autres) => autres.some((w) => w.id.endsWith(`-${b}`) && valide(w) && w.x > x0 && w.x < x1 && w.y > y0 && w.y < y1),
  camp: (v, e, miens, autres, camp) => (e.camps?.[camp]?.prise ?? 0) > v,
  breche: (v, e) => (e.ouvrages ?? []).filter((o) => !o.debout && o.x1 != null).length >= v,
};
const FILTRES = {
  tous: () => true, pietons: (u) => !fiche(u).montee, cavaliers: (u) => fiche(u).montee, elephants: (u) => fiche(u).effroi === "elephants", tireurs: (u) => Boolean(fiche(u).tir),
};
const choisir = (liste, qui) => (Array.isArray(qui) ? liste.filter((u) => qui.some((c) => u.id.endsWith(`-${c}`))) : liste.filter(FILTRES[qui ?? "tous"]));

/**
 * Un effet passager, tenu par la troupe jusqu'à `fin`. Chaque nombre multiplie une cause qui existe déjà :
 * souffle (ce que coûte la course), tirSubi (les traits qui touchent), tirFait, peur, allure, elan (poids du choc).
 */
export const passager = (u, cle) => (u.passe ? u.passe[cle] ?? 1 : 1);

export const preparerMoments = (liste = []) => liste.map((m) => ({ ...m, fait: false }));

/** À appeler toutes les quatre secondes. `ajouter` fait entrer des renforts sur le terrain. */
export function vivreMoments(etat, tour, { noter, ajouter }) {
  const maintenant = etat.temps + tour.t;
  for (const u of etat.unites) if (u.passe && maintenant > u.passe.fin) u.passe = null;
  for (const m of etat.moments ?? []) {
    if (m.fait) continue;
    const miens = etat.unites.filter((u) => u.camp === m.camp), autres = etat.unites.filter((u) => u.camp !== m.camp), e = { temps: etat.temps, t: tour.t, camps: etat.camps, ouvrages: etat.ouvrages };
    if (!Object.entries(m.quand).every(([k, v]) => QUAND[k](v, e, miens, autres, m.camp))) continue;
    m.fait = true;
    for (const [cle, liste] of [["siens", miens], ["autres", autres]]) {
      const x = m[cle];
      if (!x) continue;
      for (const u of choisir(liste, x.qui)) {
        if (!valide(u)) continue;
        if (x.moral) u.moral = Math.max(0, Math.min(1, u.moral + x.moral));
        if (x.rangs) u.cohesion = Math.max(0, Math.min(1, u.cohesion + x.rangs));
        if (x.fatigue) u.fatigue = Math.max(0, Math.min(1, u.fatigue + x.fatigue));
        if (x.coups) u.coups = u.coupsDepart;
        if (x.dure) u.passe = { fin: maintenant + x.dure, souffle: x.souffle, tirSubi: x.tirSubi, tirFait: x.tirFait, peur: x.peur, allure: x.allure, elan: x.elan };
      }
    }
    if (m.brule) for (const o of etat.ouvrages ?? []) if (m.brule.includes(o.type) && o.camp !== m.camp && o.debout) { o.solidite *= 0.35; o.feu = true; }
    if (m.renforts) ajouter(m.renforts, m.camp);
    if (m.brume != null && etat.relief) etat.brume = m.brume;
    const la = miens.find((u) => u.general) ?? miens.find(valide) ?? autres[0];
    noter(tour, { camp: m.camp, id: la?.id, x: m.x ?? la?.x ?? 800, y: m.y ?? la?.y ?? 500 }, "moment", m.titre);
    tour.evenements[tour.evenements.length - 1].moment = { titre: m.titre, texte: m.texte, source: m.source, camp: m.camp };
  }
}
