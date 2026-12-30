// Les grands généraux, simulés. Chacun a sa façon de gagner : c'est une liste de plans qu'il essaie avant
// tous les autres, une place dans la bataille, et ce qu'il ose. Il n'a aucun bonus : ses hommes sont ceux
// de son armée, et il perd comme tout le monde quand son idée ne prend pas. Rangés du plus ancien au plus récent.
// `plans` : les mots de ia/regles.js. `foi` : à quel point il préfère sa manière à une autre qui semble
// aussi bonne. `poste` : où il se tient. Sources et doutes : voir SOURCES.md.

const plan = (nom, reste) => ({ nom, rythme: "assaut", cavalerie: "cavaliers", ...reste });

export const GENERAUX = {
  cyrus: {
    nom: "Cyrus", titre: "Roi des Perses", dates: "vers 600-530 av. J.-C.", nation: "perse", armee: "perse/peuples",
    bio: "Il hérite d'un petit royaume de montagne et laisse le plus grand empire qu'on ait jamais vu. À Babylone, il se fait couronner au lieu de tout brûler.",
    maniere: "Il regarde ce que l'ennemi a de meilleur et cherche ce qui l'annule. À Sardes, il met des chameaux devant la plus belle cavalerie d'Asie. Les archers finissent.",
    faille: "Il va lui-même au bout de ses guerres, toujours plus loin. Chez les Massagètes, d'après Hérodote, il n'en est pas revenu.",
    poste: "centre", foi: 0.045,
    plans: [plan("attendre sous les flèches, la cavalerie d'abord", { rythme: "attendre" }), plan("avancer jusqu'à portée d'arc", { rythme: "avancer", cavalerie: "garde" }), plan("fixer de face, tourner par les ailes", { rythme: "avancer", cavalerie: "flanc" })],
    paroles: { debut: ["Quelle est leur meilleure troupe ? C'est elle qu'il faut rendre inutile.", "Les chameaux devant. Faites-moi confiance."], avantage: ["Leurs chevaux ont peur. Avancez."], danger: ["Les pays faciles font des hommes faciles. Nous, on vient des montagnes."], victoire: ["Ne brûlez rien. Tout ça est à nous, maintenant."], defaite: ["J'avais fini par croire que la chance était de ma famille."] },
    source: "Hérodote, 1.79-84, 1.189-191 et 1.201-214 ; Cylindre de Cyrus",
  },
  leonidas: {
    nom: "Léonidas", titre: "Roi de Sparte", dates: "vers 540-480 av. J.-C.", nation: "grec", armee: "grec/sparte",
    bio: "Il devient roi tard, parce que ses frères sont morts avant lui. Il choisit trois cents hommes qui ont déjà un fils, et il part vers le nord.",
    maniere: "Un endroit étroit, des hommes qui se relaient, et des fuites jouées : l'ennemi court en désordre, et la ligne se retourne d'un seul coup.",
    faille: "Il ne reculera pas. Si quelqu'un trouve le sentier derrière lui, tout est fini.",
    poste: "elite", foi: 0.05,
    plans: [plan("tenir le mur", { rythme: "attendre", cavalerie: "garde", defense: true }), plan("attendre de pied ferme", { rythme: "attendre", cavalerie: "garde" }), plan("les Égaux au centre, droit devant", { rythme: "avancer", axe: "centre", cavalerie: "garde" })],
    paroles: { debut: ["Nos armes ? Qu'ils viennent les prendre.", "Mangez bien ce matin. Ce soir, on dîne chez Hadès."], avantage: ["Retournez-vous. Maintenant."], danger: ["Derrière nous, il y a la mer, un mur, et toute la Grèce."], victoire: ["Ils reviendront demain. Aiguisez."], defaite: ["Que quelqu'un le dise, à Sparte."] },
    source: "Hérodote, 7.204-228 ; Plutarque, Apophtegmes des Laconiens, 225",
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
  philippe: {
    nom: "Philippe II", titre: "Roi de Macédoine", dates: "382-336 av. J.-C.", nation: "macedoine", armee: "macedoine/philippe2",
    bio: "Otage à Thèbes à quinze ans, il regarde travailler Épaminondas. Roi à vingt-trois ans, il allonge la pique de ses paysans, et vingt ans plus tard la Grèce est à lui. Une flèche lui a pris l'œil droit.",
    maniere: "Il recule devant toi, en ordre, jusqu'à ce que ta ligne se déchire. Puis ses piques repartent en avant, et ses cavaliers entrent dans le trou.",
    faille: "Sa ruse demande du temps, et de la place derrière lui. Frappe avant qu'il ait fini de reculer.",
    poste: "elite", foi: 0.05,
    plans: [plan("reculer, puis mordre", { ceder: true }), plan("les piques au centre, les Compagnons à gauche", { rythme: "avancer", axe: "gauche", cavalerie: "coin" }), plan("toute la phalange, et les cavaliers sur le côté", { cavalerie: "flanc" })],
    paroles: { debut: ["D'habitude, j'envoie un âne chargé d'or. Avec vous, j'ai pris les piques.", "Un pas en arrière. Encore un."], avantage: ["Là. Le trou. Où est mon fils ?"], danger: ["J'ai déjà donné un œil, une épaule et une jambe. Il m'en reste."], victoire: ["Enterrez-les avec leurs armes. Que personne ne dise du mal de ces hommes."], defaite: ["Je recule comme les béliers. Pour revenir plus fort."] },
    source: "Diodore, 16 ; Polyen, 4.2 et 2.38 ; Démosthène, Sur la couronne, 67 ; Plutarque, Vie de Pélopidas, 18 et 26",
  },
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
  marius: {
    nom: "Marius", titre: "Sept fois consul", dates: "157-86 av. J.-C.", nation: "cesar", armee: "cesar/marius",
    bio: "Né près d'Arpinum, sans un seul ancêtre célèbre. Il ouvre l'armée aux pauvres et leur fait porter leur maison sur le dos. À la fin, c'est contre Rome qu'il s'en sert.",
    maniere: "Il garde ses hommes derrière un rempart jusqu'à ce qu'ils supplient de sortir. Puis il les met sur une hauteur, et il cache trois mille hommes dans ton dos.",
    faille: "Il prend son temps. Contre quelqu'un qui ne vient pas le chercher, il n'a pas grand-chose.",
    poste: "centre", foi: 0.045,
    plans: [plan("la hauteur, et qu'ils montent", { rythme: "monter", cavalerie: "garde" }), plan("attendre, puis la réserve", { rythme: "attendre", cavalerie: "garde" }), plan("tenir de face, tomber dans leur dos", { rythme: "avancer", cavalerie: "flanc" })],
    paroles: { debut: ["Vous avez soif ? Il y a de l'eau en bas. Elle se paie avec du sang.", "Regardez-les bien. Ce sont des hommes."], avantage: ["Marcellus est derrière eux. Poussez."], danger: ["On a porté plus lourd que ça, et plus loin."], victoire: ["La loi parlait. Avec le bruit des armes, je ne l'ai pas entendue."], defaite: ["Va leur dire que tu as vu Marius assis dans les ruines de Carthage."] },
    source: "Plutarque, Vie de Marius ; Salluste, Guerre de Jugurtha, 84-86 ; Frontin, 2.4.6",
  },
  pompee: {
    nom: "Pompée", titre: "Le Grand, trois fois consul", dates: "106-48 av. J.-C.", nation: "cesar", armee: "cesar/pompee",
    bio: "À vingt-trois ans, il lève trois légions à lui tout seul. Il débarrasse la mer de ses pirates en trois mois et range l'Orient. On l'appelle le Grand, et il laisse faire.",
    maniere: "Plus d'hommes, plus de chevaux, plus de blé. Sa ligne ne bouge pas, et toute sa cavalerie se jette sur un seul côté.",
    faille: "Il écoute trop ceux qui l'entourent. Et quand son plan casse, il n'en a pas un deuxième.",
    poste: "centre", foi: 0.05,
    plans: [plan("la cavalerie décide seule", { rythme: "attendre", cavalerie: "flanc" }), plan("laisser l'autre s'épuiser", { rythme: "attendre", cavalerie: "garde" }), plan("tout le nombre, d'un coup", { cavalerie: "flanc" })],
    paroles: { debut: ["Vous me récitez encore la loi ? J'ai une épée.", "Que la ligne ne bouge pas. Laissez-les courir."], avantage: ["Toute la cavalerie. Du même côté."], danger: ["J'avais dit qu'il me suffisait de taper du pied pour avoir des légions."], victoire: ["On m'appelle le Grand depuis mes vingt-cinq ans. Il fallait bien continuer."], defaite: ["Quoi, jusque dans le camp ?"] },
    source: "Plutarque, Vie de Pompée, 6, 10, 57 et 68-73 ; César, Guerre civile, 3.82-96",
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
  arminius: {
    nom: "Arminius", titre: "Prince des Chérusques", dates: "vers 18 av. - 21 apr. J.-C.", nation: "germains", armee: "germains/arminius",
    bio: "Citoyen romain, chevalier, officier. Il dîne avec Varus la veille. Il sait comment une légion se range, donc il sait où elle ne peut pas le faire. Les siens l'assassinent à trente-sept ans.",
    maniere: "Un chemin entre l'eau et les arbres. Il laisse la colonne s'étirer, puis il l'attaque de côté, morceau par morceau.",
    faille: "En terrain ouvert, contre des légions en ordre, ses hommes sans cuirasse ne tiennent pas longtemps.",
    poste: "elite", foi: 0.05,
    plans: [plan("sortir des arbres, sur le côté", { cavalerie: "flanc" }), plan("les laisser s'enfoncer", { rythme: "attendre", cavalerie: "flanc" }), plan("tout sur un bout de la colonne", { axe: "gauche", cavalerie: "cavaliers" })],
    paroles: { debut: ["Voilà Varus. Et voilà ses légions.", "Attends qu'ils soient tous dans la boue."], avantage: ["Les chevaux. Frappez d'abord les chevaux."], danger: ["Mon frère est en face, de leur côté. Qu'il ne me voie pas reculer."], victoire: ["Trois aigles. Choisissez-leur un beau chêne."], defaite: ["Couvrez-moi le visage de sang. Ils me connaissent."] },
    source: "Tacite, Annales, 1.55-68, 2.9-21 et 2.88 ; Velleius Paterculus, 2.118 ; Dion Cassius, 56.18-22",
  },
};
for (const [cle, g] of Object.entries(GENERAUX)) g.cle = cle;

/** Le plan qu'il a en tête, pour l'Ia. */
export const doctrineDe = (cle) => { const g = GENERAUX[cle]; return g ? { plans: g.plans, foi: g.foi } : null; };
/** À quel tirage correspond sa place préférée dans `choisirGeneral`. */
export const posteDe = (cle) => ({ centre: 0.1, elite: 0.7, cavalerie: 0.95 })[GENERAUX[cle]?.poste] ?? null;
/** Le général simulé qui se cache derrière « César », « Hannibal » ou « Épaminondas et Pélopidas », s'il y en a un. */
export const generalNomme = (chef = "") => Object.values(GENERAUX).find((g) => chef.startsWith(g.nom))?.cle ?? null;
