// Les grands généraux, simulés. Chacun a sa façon de gagner : c'est une liste de plans qu'il essaie avant
// tous les autres, une place dans la bataille, et ce qu'il ose. Il n'a aucun bonus : ses hommes sont ceux
// de son armée, et il perd comme tout le monde quand son idée ne prend pas.
// `plans` : les mots de ia/regles.js. `foi` : à quel point il préfère sa manière à une autre qui semble
// aussi bonne. `poste` : où il se tient. Sources et doutes : voir SOURCES.md.

const plan = (nom, reste) => ({ nom, rythme: "assaut", cavalerie: "cavaliers", ...reste });

export const GENERAUX = {
  alexandre: {
    nom: "Alexandre", titre: "Roi de Macédoine", dates: "356-323 av. J.-C.", nation: "macedoine", armee: "macedoine/alexandre",
    bio: "Roi à vingt ans, maître de l'Asie à trente. Il charge en tête, toujours, et il porte huit cicatrices. Il n'a jamais perdu une bataille rangée.",
    maniere: "Ses piques tiennent le centre. Lui attend, à droite, avec ses Compagnons. Dès qu'un trou s'ouvre, il y entre et va droit sur le roi d'en face.",
    faille: "Il est au premier rang. S'il tombe, il n'y a plus d'armée. Et sa gauche se bat seule pendant qu'il gagne.",
    poste: "cavalerie", foi: 0.05,
    plans: [plan("fixer au centre, frapper leur chef à droite", { rythme: "avancer", axe: "droite", cavalerie: "coin" }), plan("l'aile droite en avant, en oblique", { axe: "droite", cavalerie: "coin" }), plan("toute la ligne, vite", { cavalerie: "flanc" })],
    paroles: { debut: ["Le roi d'en face est là-bas. Je le veux.", "Tenez le centre. Je m'occupe du reste."], avantage: ["Il y a un trou. Avec moi !"], danger: ["Une blessure ? Laisse-la saigner."], victoire: ["Encore une. Où est la suivante ?"], defaite: ["Je n'ai pas appris à perdre. C'est peut-être mon tort."] },
    source: "Arrien, Anabase, 3.8-15 ; Plutarque, Vie d'Alexandre",
  },
  pyrrhus: {
    nom: "Pyrrhus", titre: "Roi d'Épire", dates: "319-272 av. J.-C.", nation: "epire", armee: "epire/heraclee",
    bio: "Cousin d'Alexandre, roi deux fois, chassé une. Hannibal le classait parmi les trois plus grands. Il n'a jamais su garder ce qu'il prenait.",
    maniere: "Il use l'ennemi avec sa ligne, garde ses éléphants à l'abri des javelots, et les lâche quand les chevaux d'en face sont fatigués.",
    faille: "Il gagne en perdant ses meilleurs officiers. Une longue guerre le tue, même s'il gagne toutes les batailles.",
    poste: "elite", foi: 0.045,
    plans: [plan("la ligne d'abord, les éléphants à la fin", { rythme: "avancer", elephants: "tard" }), plan("les phalanges au centre", { axe: "centre", elephants: "tard", cavalerie: "garde" }), plan("les éléphants sur leur cavalerie", { cavalerie: "flanc" })],
    paroles: { debut: ["L'ordre de ces barbares n'a rien de barbare.", "Pas les éléphants. Pas encore."], avantage: ["Maintenant, les éléphants."], danger: ["Qui est tombé ? Ne me dites pas les noms. Pas maintenant."], victoire: ["Encore une victoire comme celle-ci, et je rentre seul."], defaite: ["Je laisse un beau champ de bataille à d'autres."] },
    source: "Plutarque, Vie de Pyrrhus, 16-25 ; Denys d'Halicarnasse, 19-20",
  },
  hannibal: {
    nom: "Hannibal", titre: "Général de Carthage", dates: "247-183 av. J.-C.", nation: "carthage", armee: "carthage/cannes",
    bio: "Quinze ans en Italie sans une seule mutinerie, avec une armée où l'on parlait dix langues. Il a perdu un œil dans les marais et n'en a jamais parlé.",
    maniere: "Il choisit le terrain et laisse l'autre s'avancer. Son centre plie sans casser, ses ailes se referment, sa cavalerie revient dans le dos.",
    faille: "Il a besoin de la cavalerie. Si la sienne ne gagne pas aux ailes, le centre qui plie devient un centre qui rompt.",
    poste: "centre", foi: 0.05,
    plans: [plan("le centre plie, les ailes se ferment", { ceder: true }), plan("les attendre, la cavalerie d'abord", { rythme: "attendre" }), plan("fixer de face, frapper de côté", { rythme: "avancer", cavalerie: "flanc" })],
    paroles: { debut: ["Ils sont nombreux. Pas un seul ne s'appelle Giscon.", "Laisse-les avancer. Encore un peu."], avantage: ["La porte est fermée."], danger: ["J'ai vu pire. C'était en montagne, et il neigeait."], victoire: ["Ramassez leurs armes. Elles sont meilleures que les nôtres."], defaite: ["J'aurais dû choisir l'endroit."] },
    source: "Polybe, 3 ; Tite-Live, 21-22 ; Plutarque, Vie de Fabius, 15",
  },
  scipion: {
    nom: "Scipion", titre: "Consul romain", dates: "236-183 av. J.-C.", nation: "rome", armee: "rome/consul",
    bio: "À vingt ans, il a vu Cannes, et il en est revenu. Il a passé dix ans à apprendre comment son ennemi pensait, puis il l'a battu chez lui.",
    maniere: "Ses meilleures troupes sont aux ailes et attaquent en premier. Le centre se montre, avance un peu, et n'arrive jamais au contact.",
    faille: "Il lui faut une bonne cavalerie alliée. Et un centre qui attend peut se faire bousculer.",
    poste: "centre", foi: 0.045,
    plans: [plan("les ailes d'abord, le centre attend", { refuser: true }), plan("avancer, puis déborder des deux côtés", { rythme: "avancer", cavalerie: "flanc" }), plan("la cavalerie d'abord, puis le dos", { rythme: "attendre" })],
    paroles: { debut: ["Je connais cette bataille. J'étais du mauvais côté.", "Le centre ne bouge que si je le dis."], avantage: ["Les ailes sont passées. Refermez."], danger: ["On n'abandonne pas une ligne. On en met une autre derrière."], victoire: ["C'est lui qui m'a appris."], defaite: ["Je préfère sauver un citoyen que tuer mille ennemis. Aujourd'hui, ni l'un ni l'autre."] },
    source: "Polybe, 10-11, 15.9-14 ; Tite-Live, 28-30",
  },
  cesar: {
    nom: "César", titre: "Proconsul des Gaules", dates: "100-44 av. J.-C.", nation: "cesar", armee: "cesar/gaules",
    bio: "Il écrit la nuit ce qu'il a fait le jour, et il s'arrange pour avoir toujours raison. Huit ans de guerre, un million de morts d'après Plutarque.",
    maniere: "Il marche plus vite que les nouvelles. Il se retranche, laisse l'autre attaquer en montant, et garde une réserve que personne n'a vue.",
    faille: "Il va trop loin, trop vite, avec trop peu de vivres. Plusieurs fois, seule la chance l'a sauvé, et il le sait.",
    poste: "elite", foi: 0.045,
    plans: [plan("tenir, puis la réserve", { rythme: "attendre", cavalerie: "garde" }), plan("l'aile de la Dixième", { axe: "droite", cavalerie: "garde" }), plan("vite, avant qu'ils ne soient prêts", {})],
    paroles: { debut: ["Creusez. On se battra après.", "La Dixième est là ? Alors on peut commencer."], avantage: ["La quatrième ligne. Maintenant."], danger: ["Donnez-moi un bouclier."], victoire: ["J'écrirai que c'était difficile."], defaite: ["Aujourd'hui, ils tenaient la victoire. Il leur manquait quelqu'un pour s'en servir."] },
    source: "César, Guerre des Gaules et Guerre civile ; Plutarque, Vie de César",
  },
  vercingetorix: {
    nom: "Vercingétorix", titre: "Chef des Arvernes", dates: "vers 80-46 av. J.-C.", nation: "gaule", armee: "gaule/coalition",
    bio: "Son père a été tué pour avoir voulu être roi. Lui réunit en un hiver des peuples qui se battaient depuis toujours, et leur fait brûler leurs propres villes.",
    maniere: "Pas de bataille. Des cavaliers sur les convois, la terre brûlée, et une armée sur une hauteur que l'ennemi doit monter.",
    faille: "Ses hommes sont courageux et pressés. Tenir une coalition, c'est promettre une victoire, et une victoire demande une bataille.",
    poste: "elite", foi: 0.045,
    plans: [plan("tenir la hauteur", { rythme: "monter", cavalerie: "garde" }), plan("la cavalerie sur leur camp", { rythme: "attendre", cavalerie: "camp" }), plan("la cavalerie partout, la ligne attend", { rythme: "attendre", cavalerie: "flanc" })],
    paroles: { debut: ["Qu'ils montent.", "Ils ont faim. Nous, non."], avantage: ["Regarde-les redescendre."], danger: ["Une ville se reconstruit. Un peuple, non."], victoire: ["Dis-le aux autres peuples. Cette nuit."], defaite: ["J'ai pris les armes pour la liberté de tous. S'il faut quelqu'un, prenez-moi."] },
    source: "César, Guerre des Gaules, 7",
  },
  epaminondas: {
    nom: "Épaminondas", titre: "Béotarque de Thèbes", dates: "vers 418-362 av. J.-C.", nation: "grec", armee: "grec/thebes",
    bio: "Pauvre, philosophe, et l'homme qui a brisé Sparte en un après-midi. Il est mort en gagnant, et Thèbes est morte avec lui.",
    maniere: "Une aile de cinquante rangs, tout droit sur leur meilleure troupe. L'autre aile recule et fait attendre.",
    faille: "Tout est sur une aile. Si on la contourne avant qu'elle ne touche, il ne reste rien.",
    poste: "elite", foi: 0.05,
    plans: [plan("la gauche massée sur leur élite", { axe: "gauche" }), plan("la gauche massée, la cavalerie sur le côté", { axe: "gauche", cavalerie: "flanc" }), plan("attendre, puis la gauche", { rythme: "avancer", axe: "gauche" })],
    paroles: { debut: ["Écrase la tête du serpent. Le reste ne mordra plus.", "Que la droite recule. Lentement."], avantage: ["Un pas de plus. Donnez-moi un seul pas."], danger: ["Mon bouclier est-il sauf ?"], victoire: ["C'est assez."], defaite: ["Alors faites la paix."] },
    source: "Xénophon, Helléniques, 6.4 et 7.5 ; Plutarque, Vie de Pélopidas ; Diodore, 15",
  },
  surena: {
    nom: "Suréna", titre: "Chef de la maison Suren", dates: "vers 84-52 av. J.-C.", nation: "parthes", armee: "parthes/surena",
    bio: "Pas trente ans, maquillé comme un prince, et le premier à battre une grande armée romaine sans infanterie. Son roi l'a fait tuer l'année suivante.",
    maniere: "Des flèches, et encore des flèches : mille chameaux en apportent. Quand la ligne se défait, les cavaliers en armure passent au milieu.",
    faille: "Il n'a personne pour tenir un terrain. Contre un fort, une forêt ou la nuit, il ne peut rien.",
    poste: "cavalerie", foi: 0.05,
    plans: [plan("les flèches, sans jamais s'arrêter", { rythme: "attendre", cavalerie: "flanc" }), plan("tourner autour", { rythme: "avancer", cavalerie: "flanc" }), plan("les flèches, puis les lances", { cavalerie: "coin", axe: "droite" })],
    paroles: { debut: ["Couvrez vos armures. Qu'ils nous croient faibles.", "Combien de flèches avons-nous ? Toutes."], avantage: ["Ils se serrent. C'est ce que je voulais."], danger: ["Reculez. Reculer n'est pas fuir."], victoire: ["Envoyez la tête au roi. Il joue Euripide ce soir."], defaite: ["Il nous fallait plus de place."] },
    source: "Plutarque, Vie de Crassus, 21-33",
  },
};
for (const [cle, g] of Object.entries(GENERAUX)) g.cle = cle;

/** Le plan qu'il a en tête, pour l'Ia. */
export const doctrineDe = (cle) => { const g = GENERAUX[cle]; return g ? { plans: g.plans, foi: g.foi } : null; };
/** À quel tirage correspond sa place préférée dans `choisirGeneral`. */
export const posteDe = (cle) => ({ centre: 0.1, elite: 0.7, cavalerie: 0.95 })[GENERAUX[cle]?.poste] ?? null;
/** Le général simulé qui se cache derrière « César », « Hannibal » ou « Épaminondas et Pélopidas », s'il y en a un. */
export const generalNomme = (chef = "") => Object.values(GENERAUX).find((g) => chef.startsWith(g.nom))?.cle ?? null;
