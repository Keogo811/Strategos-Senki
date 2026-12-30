// Ce que chacun appelle « bien se battre ». C'est ici que les deux élèves deviennent différents : les
// mêmes règles, le même réseau, les mêmes rêves, mais pas le même but. Io compte ses hommes. Ia compte les tiens.
export const pertes = (etat, camp) => { const l = etat.unites.filter((u) => u.camp === camp && !u.attendu), n = l.reduce((s, u) => s + u.initial, 0); return n ? 1 - l.reduce((s, u) => s + u.effectif, 0) / n : 0; };

export const BUTS = {
  io: { nom: "Io", but: "Gagner, et ramener ses hommes." },
  ia: { nom: "Ia", but: "Gagner, et ne rien laisser derrière." },
};
