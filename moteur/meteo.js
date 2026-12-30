// Le temps qu'il fait. Il ne choisit pas de camp, sauf le vent et le soleil, qui en ont toujours un dans les yeux.
export const METEOS = {
  clair: { nom: "Ciel clair", texte: "Rien ne gêne personne.", brume: Infinity },
  pluie: { nom: "Pluie", texte: "Les cordes d'arc se détendent, le sol colle, on voit mal.", brume: 420, tir: { fleches: 0.55, pierres: 0.8, javelots: 0.9, traits: 0.6, blocs: 0.9 }, souffle: 1.15, allure: 0.93, rangs: 1.25 },
  brouillard: { nom: "Brouillard", texte: "À deux cents pas, un homme disparaît. Il se lève peu à peu.", brume: 170, leve: 2400 },
  chaleur: { nom: "Grande chaleur", texte: "Sous le bronze, on s'épuise deux fois plus vite. Le repos compte.", souffle: 1.35 },
  neige: { nom: "Neige", texte: "Les doigts gelés tiennent mal la hampe, et l'on s'enfonce.", brume: 380, tir: { fleches: 0.7, pierres: 0.8, javelots: 0.8 }, souffle: 1.25, allure: 0.85, rangs: 1.3 },
  vent: { nom: "Vent de poussière", texte: "Celui qui l'a dans le dos lance plus loin. L'autre se bat les yeux fermés.", vent: true, brume: 520 },
};
export const meteoDe = (etat) => METEOS[etat.meteo?.cle] ?? METEOS.clair;
/** Jusqu'où l'on voit. Le brouillard se lève avec le jour. */
export function porteeVue(etat) {
  const m = meteoDe(etat), carte = etat.relief?.brume ?? Infinity;
  let v = Math.min(etat.brume ?? Infinity, m.brume ?? Infinity);
  if (m.leve) v += 900 * Math.max(0, etat.temps / m.leve - 0.15);
  return Math.min(carte, v);
}
/** Un trait contre le vent tombe court ; dans le dos, il porte. `vent` : le camp qu'il pousse. */
export function effetTir(etat, u, arme) {
  const m = meteoDe(etat);
  return (m.tir?.[arme] ?? 1) * (m.vent ? (etat.meteo.pour === u.camp ? 1.12 : 0.62) : 1);
}
