// Des faits réels, montrés quand la bataille s'y prête. Chaque entrée cite sa source.
// `quand` : les situations où elle éclaire ce qui vient de se passer.
// `armees` : seulement si une de ces armées est présente.

export const THEMES = { plan: "Le plan", ordre: "L'ordre", choc: "Le choc", ruse: "La ruse", peur: "La peur", terrain: "Le terrain", hommes: "Les hommes" };

export const ANECDOTES = [
  { quand: ["refus", "deploiement"], titre: "L'ordre donné trop tard",
    texte: "À Mantinée, en 418, le roi Agis change son plan au moment où les lignes s'élancent. Deux de ses officiers refusent de bouger. Un trou reste ouvert dans son armée. Il gagne quand même, et les deux officiers sont bannis.",
    source: "Thucydide, 5.71-72" },
  { quand: ["deploiement"], armees: ["grec"], titre: "Marcher au son des flûtes",
    texte: "À Mantinée, les Argiens avancent avec fougue. Les Spartiates, eux, marchent lentement au rythme de flûtistes. Ce n'est pas un rite : c'est pour garder la ligne droite.",
    source: "Thucydide, 5.70" },
  { quand: ["deploiement", "flanc"], armees: ["grec"], titre: "Toutes les armées glissent à droite",
    texte: "Chaque hoplite cache son côté nu derrière le bouclier de son voisin de droite. De proche en proche, toute la ligne dérive vers la droite et déborde l'aile gauche d'en face.",
    source: "Thucydide, 5.71" },
  { quand: ["fleches", "deploiement"], armees: ["perse"], titre: "Le mur d'osier",
    texte: "À Platées, en 479, les Perses plantent leurs grands boucliers en palissade et tirent par-dessus. Les Spartiates encaissent les flèches en attendant des présages favorables. On se bat d'abord au mur, et quand il tombe, au corps à corps.",
    source: "Hérodote, 9.61-62" },
  { quand: ["choc", "fuite"], armees: ["perse"], titre: "Le courage sans l'armure",
    texte: "Hérodote ne méprise pas les Perses de Platées : il les dit aussi braves et aussi forts que les Grecs. Il leur manquait l'armure et la cohésion. Ils s'élançaient seuls ou par petits groupes, et saisissaient les lances à pleines mains pour les briser.",
    source: "Hérodote, 9.62" },
  { quand: ["general"], titre: "Tant que le chef vivait",
    texte: "À Platées, Mardonios combat sur un cheval blanc, entouré de mille hommes d'élite. Tant qu'il est en vie, les Perses tiennent. Quand il tombe, ils cèdent.",
    source: "Hérodote, 9.63" },
  { quand: ["choc", "assaut"], titre: "Rester immobile est une erreur",
    texte: "À Pharsale, en 48, Pompée ordonne à ses hommes d'attendre la charge sans bouger. César le critique : l'élan échauffe le courage, et c'est pour cela que les anciens sonnaient les trompettes et poussaient le cri tous ensemble.",
    source: "César, Guerre civile, 3.92" },
  { quand: ["fatigue", "assaut"], titre: "La pause au milieu de la charge",
    texte: "À Pharsale, les soldats de César voient que l'ennemi ne vient pas à leur rencontre. Sans attendre d'ordre, ils s'arrêtent à mi-course pour souffler, puis repartent. L'expérience fait ce qu'aucun messager n'aurait eu le temps de dire.",
    source: "César, Guerre civile, 3.93" },
  { quand: ["melee"], titre: "Un tremblement de terre passé inaperçu",
    texte: "Tite-Live raconte que pendant la bataille du lac Trasimène, en 217, la terre a tremblé assez fort pour abattre des villes. Aucun des combattants ne s'en serait aperçu.",
    source: "Tite-Live, 22.5" },
  { quand: ["releve", "deploiement"], armees: ["rome"], titre: "En être aux triarii",
    texte: "Les vétérans attendent un genou en terre, le bouclier sur l'épaule. Quand les deux premières lignes se replient par les intervalles, ils se lèvent, et l'ennemi qui croyait poursuivre voit surgir une armée neuve. « En être aux triarii » voulait dire : n'avoir plus que ça.",
    source: "Tite-Live, 8.8" },
  { quand: ["flanc", "percee"], titre: "Trop serrés pour se battre",
    texte: "À Cannes, en 216, les Romains enfoncent le centre d'Hannibal, qui recule sans rompre. Les Africains se rabattent sur les côtés, la cavalerie ferme l'arrière. Entassés, les légionnaires n'ont plus la place de lever le bras.",
    source: "Polybe, 3.115-116" },
  { quand: ["assaut", "deploiement"], armees: ["rome"], titre: "Le bruit avant le choc",
    texte: "Polybe décrit l'usage romain : avancer en frappant les boucliers avec les armes, tout en poussant le cri de guerre. À Télamon, face aux Gaulois, le vacarme est tel que la campagne entière semble crier.",
    source: "Polybe, 1.34 et 2.29" },
  { quand: ["duree"], titre: "Deux ou trois heures",
    texte: "Végèce prévient les généraux : une bataille rangée se décide en deux ou trois heures, et le vaincu n'a plus d'espoir ensuite. Tout ce qui peut être décidé avant doit l'être.",
    source: "Végèce, 3.9" },
  { quand: ["refus", "messager"], titre: "Le général débutant",
    texte: "Pour Onasandre, donner soi-même ses ordres à toute l'armée est la marque d'un chef sans expérience. Le bon général parle à ses officiers, qui transmettent de rang en rang.",
    source: "Onasandre, 25" },
  { quand: ["general", "deploiement"], titre: "Le général ne doit pas se battre",
    texte: "Onasandre déconseille au général d'entrer lui-même dans la mêlée. Même brave, il rend moins service avec son bras qu'avec sa tête, et sa mort ferait plus de mal que son courage ne ferait de bien.",
    source: "Onasandre, 33" },
  { quand: ["deploiement", "relief"], titre: "La ruse était la règle",
    texte: "On imagine deux phalanges qui se donnent rendez-vous en plaine. L'historien Roel Konijnendijk a repris les récits : dans environ deux batailles sur trois, un camp cherche à tromper, à surprendre ou à prendre l'avantage du terrain.",
    source: "R. Konijnendijk, Classical Greek Tactics, 2018" },
  { quand: ["fuite", "duree"], titre: "On meurt en fuyant",
    texte: "Le vainqueur perd rarement plus de 5 % de ses hommes, même après des heures. Les vaincus tombent surtout une fois la ligne rompue, quand ils tournent le dos.",
    source: "P. Sabin, The Face of Roman Battle, 2000" },
  { quand: ["relief"], titre: "Un seul terrain possible",
    texte: "Polybe explique pourquoi la phalange aux longues piques finit par perdre : elle n'a qu'un seul terrain, plat et nu. Un fossé, un creux, un lit de rivière suffisent à la défaire.",
    source: "Polybe, 18.31" },
];

/** Choisit une anecdote jamais montrée qui colle à la situation. `vues` : un Set, complété ici. */
export function choisirAnecdote(situations, armees, vues) {
  const possibles = ANECDOTES.filter((a) => !vues.has(a.titre) && (!a.armees || a.armees.some((n) => armees.includes(n))));
  for (const s of situations) {
    const bonnes = possibles.filter((x) => x.quand.includes(s)), a = bonnes[Math.floor(Math.random() * bonnes.length)];
    if (a) { vues.add(a.titre); return a; }
  }
  return null;
}

/** Ce qui s'est passé pendant ce tour, du plus frappant au plus banal. */
export function situationsDu(film, etat, camp) {
  const types = new Set(film.nouvelles.map((e) => e.type)), s = [];
  if (types.has("general")) s.push("general");
  if (types.has("releve")) s.push("releve");
  if (etat.rapports.some((r) => r.camp === camp)) s.push("refus");
  if (types.has("flanc")) s.push("flanc");
  if (types.has("percee")) s.push("percee");
  if (types.has("fuite")) s.push("fuite");
  if (types.has("choc")) s.push("choc");
  if (types.has("assaut")) s.push("assaut");
  if (film.lancers.some((l) => l.arme === "fleches")) s.push("fleches");
  if (etat.unites.some((u) => u.engage)) s.push("melee");
  if (etat.unites.some((u) => u.camp === camp && u.fatigue > 0.45)) s.push("fatigue");
  if (etat.tour >= 4) s.push("duree");
  if (etat.tour >= 1) s.push("messager", "relief");
  return s;
}
