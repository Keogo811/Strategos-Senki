// Dire comment la bataille s'est finie, et pourquoi. Une armée intacte qui perd son camp n'est pas une
// armée rompue : le joueur doit savoir ce qui l'a fait gagner ou perdre.
const PLACES = { camp: { mien: "Ton camp est pris", leur: "Leur camp est pris", but: "leur camp", garde: "ton camp" }, ville: { mien: "La ville est tombée", leur: "La ville est tombée", but: "la ville", garde: "la ville" } };
const place = (bataille) => PLACES[bataille?.ville ? "ville" : "camp"];

/** Ce qu'il faut faire pour gagner cette bataille-là, en une phrase. */
export function butDe({ siege, tenir }, camp, bataille = null) {
  const p = place(bataille);
  if (siege) return siege === camp ? `garder ${p.garde} jusqu'au soir, ou briser leur armée` : `prendre ${p.but} avant le soir, ou briser leur armée`;
  if (tenir) return tenir === camp ? "tenir jusqu'au soir, ou briser leur armée" : "briser leur armée avant le soir";
  return "briser leur armée, ou rester maître du terrain le soir";
}

/** Le titre de la fin et, quand il ne suffit pas, la raison. `noms` : comment s'appellent les deux joueurs. */
export function verdict(fin, camp, noms, { siege = null, tenir = null, bataille = null, spectateur = false } = {}) {
  const autre = camp === "io" ? "ia" : "io", v = fin.vainqueur, p = place(bataille);
  if (!v) return fin.nuit ? { titre: "La nuit sépare les armées", raison: "Personne n'est resté maître du terrain." } : { titre: "Les deux armées se sont rompues", raison: "" };
  if (spectateur) {
    const perdant = noms[v === "io" ? "ia" : "io"], gagnant = noms[v];
    if (fin.place) return { titre: bataille?.ville ? p.mien : `Le camp d'${perdant} est pris`, raison: "Cette bataille se perdait là." };
    return fin.nuit ? { titre: fin.terrain ? `${gagnant} garde le terrain` : `${gagnant} a tenu jusqu'au soir`, raison: "" } : { titre: `L'armée d'${perdant} s'est rompue`, raison: "" };
  }
  const gagne = v === camp;
  if (fin.place) return gagne ? { titre: p.leur, raison: "C'était le but : le reste de leur armée n'a plus rien à défendre." } : { titre: p.mien, raison: "Ton armée n'est pas forcément brisée. Mais cette bataille se perdait là." };
  if (fin.nuit && fin.terrain) return gagne ? { titre: "Le terrain est à toi", raison: `La nuit tombe, et c'est ${noms[autre]} qui demande une trêve pour ramasser ses morts.` } : { titre: `${noms[autre]} garde le terrain`, raison: "La nuit tombe, et c'est toi qui demandes une trêve pour ramasser tes morts." };
  if (fin.nuit) return gagne ? { titre: "Tu as tenu jusqu'au soir", raison: "Il fallait durer. C'est fait." } : { titre: "Le soir tombe, et ils tiennent toujours", raison: siege || tenir ? "Il fallait en finir avant la nuit." : "" };
  return { titre: gagne ? `L'armée d'${noms[autre]} s'est rompue` : "Ton armée s'est rompue", raison: "" };
}
