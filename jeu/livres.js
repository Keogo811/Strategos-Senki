// Les livres de Keogo : là où Io et Ia sont nés. Le jeu ne raconte qu'un morceau de leur vie.
export const SITE = "https://kriegsenki.keogo.workers.dev";
export const LIVRES = [
  { cle: "a1", titre: "Σκλάβος (Esclave)", numero: "Arc 1", texte: "Des champs, un maître, et pas de nom. C'est là qu'ils se trouvent, et qu'ils s'en donnent un." },
  { cle: "a2-1", titre: "Sparte, première partie", numero: "Arc 2", texte: "La cité les prend comme on prend des armes. Ils montent les rangs un mort après l'autre, jusqu'aux Thermopyles.", batailles: ["deviation", "victoire"] },
  { cle: "a2-2", titre: "Sparte, deuxième partie", numero: "Arc 2", texte: "La légende a remplacé la prudence. Sparte se croit éternelle, et eux ne vieillissent pas." },
  { cle: "a3", titre: "Roma Latina", numero: "Arc 3", texte: "Sparte n'est plus qu'une ombre. Ils regardent vers l'ouest, vers une petite ville du Latium.", batailles: ["regille", "heraclee", "benevent"] },
  { cle: "a4", titre: "Carthago", numero: "Arc 4", texte: "Après un siècle de guerres en Italie, les Démons de Sparte reviennent. Rome et Carthage se regardent.", batailles: ["tunis", "mercenaires"] },
];
export const lienArc = (cle) => `${SITE}/arc.html#${cle}`;
/** Un lien vers le dehors s'ouvre à côté : personne ne perd sa bataille pour un livre. */
export const versLeLivre = (lien, texte, classe = "") => `<a class="dehors ${classe}" href="${lien}" target="_blank" rel="noopener">${texte}</a>`;
