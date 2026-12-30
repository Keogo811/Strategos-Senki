// Ce que se disent Io et Ia. Deux jumeaux, une carte, et des milliers d'hommes qui n'existent
// que dans leur tête. Chaque échange est une liste de [qui, phrase].
// qui : 0 ou 1, l'armée que commande celui qui parle (dans une vraie bataille) ;
//       "moi" ou "autre", vu du joueur ; "io" ou "ia", par leur nom ; "" pour la voix du récit.
// Aucune phrase ne dit si celui qui parle est un homme ou une femme : chacun peut être l'un ou l'autre.

import { SUITE_HISTOIRES } from "./dialogues-suite.js";

export const COMMENCEMENT = [
  ["", "Très loin à l'est, là où les cartes de Rome deviennent blanches."],
  ["", "Ils ont le même visage, les mêmes cheveux blancs. Sparte les appelait ses démons. Le nouvel Auguste n'en a pas voulu sous son ciel."],
  ["", "Il ne leur reste plus de guerre. Alors ils s'assoient face à face, et ils reprennent celles des autres."],
  ["ia", "Ferme les yeux. Une plaine. Le vent vient de l'ouest."],
  ["io", "Je la vois. Combien d'hommes ?"],
  ["ia", "Assez pour que ça compte."],
  ["", "Il n'y a ni plaine, ni armée. Seulement deux esprits, une carte entre eux, et des morts que plus personne ne pleure."],
  ["io", "Si je les ferme assez longtemps, j'entends les boucliers."],
  ["ia", "Moi, j'entends ton erreur."],
  ["io", "Laquelle ?"],
  ["ia", "La prochaine."],
];

/** Avant la première bataille : l'autre jumeau enseigne. */
export const PREMIERE_LECON = [
  ["autre", "Assieds-toi. Avant de te battre contre moi, je vais te montrer mes gestes."],
  ["moi", "Tu m'apprends à te vaincre ?"],
  ["autre", "Je t'apprends à perdre moins vite. Une plaine, neuf troupes. Les miennes n'ont jamais combattu."],
  ["autre", "Retiens une seule chose : un ordre voyage à cheval. Il part de toi, et il met du temps."],
];

/** Avant une vraie bataille, et après, selon l'armée qui l'emporte. */
export const HISTOIRES = {
  ...SUITE_HISTOIRES,
  marathon: {
    avant: [
      [1, "Je débarque avec la flotte de Darius. Toi, tu as des paysans en bronze."],
      [0, "Des paysans qui courent."],
      [1, "Un kilomètre et demi, avec un bouclier. Ils arriveront morts."],
      [0, "Ils arriveront vite. Tes archers n'auront pas le temps de compter."],
      [1, "Ton centre est mince. Je le vois d'ici."],
      [0, "Regarde-le bien. Pendant ce temps, tu ne regardes pas mes ailes."],
    ],
    fin: [
      [[0, "La mer est derrière toi. Il fallait y penser avant de débarquer."], [1, "On recommence. Cette fois, je garde les ailes."]],
      [[1, "Le centre a cédé, et tes ailes étaient encore loin. Athènes brûle ce soir."], [0, "Elle brûlera deux fois, dans l'histoire. Pas aujourd'hui. Remets les pièces."]],
    ],
  },
  platees: {
    avant: [
      ["ia", "La version d'Hérodote. Le roi est mort, Pausanias commande, et personne ne parle des Léontides."],
      ["io", "Il a passé onze jours à ne rien faire. C'était la bonne idée."],
      [1, "Onze jours que tu ne bouges pas. Tu as soif."],
      [0, "Et toi, des milliers de bouches à nourrir. On verra qui a faim."],
      [1, "Mes cavaliers tiennent la source."],
      [0, "Moi, la pente. Traverse, je t'en prie."],
    ],
    fin: [
      [[0, "Tu as traversé."], [1, "J'ai traversé."], [0, "Ils traversent toujours."]],
      [[1, "Des flèches, des chevaux, de la patience. Tes lances n'ont rien touché."], [0, "Je suis descendu trop tôt. Je ne le referai pas."]],
    ],
  },
  delion: {
    avant: [
      [0, "Il fait presque nuit. Personne n'attaque à cette heure."],
      [1, "C'est pour ça que j'attaque."],
      [0, "Je ne vois pas ton armée."],
      [1, "Il y a une colline entre nous. Demande-toi ce qu'il y a derrière."],
      [0, "Vingt-cinq rangs de Thébains. J'ai lu Thucydide."],
      [1, "Alors tu sais aussi ce qui arrive par le côté."],
    ],
    fin: [
      [[0, "Ta colonne pesait lourd. Elle pesait au mauvais endroit."], [1, "Note-le. Je m'en souviendrai plus longtemps que toi."]],
      [[1, "Deux escadrons. Il a suffi de deux escadrons et d'une colline."], [0, "Socrate était dans les rangs athéniens. Il a reculé sans courir."], [1, "Toi, tu as couru."]],
    ],
  },
  mantinee: {
    avant: [
      [0, "J'entends les flûtes. Mes hommes marchent lentement."],
      [1, "Les miens courent. On verra qui arrive entier."],
      [0, "Ta ligne glisse à droite."],
      [1, "La tienne aussi. Elles glissent toujours. La question, c'est qui tombe dans le trou."],
      [0, "Agis a donné son ordre trop tard."],
      [1, "Et deux officiers ont dit non. Les tiens, ils obéissent ?"],
    ],
    fin: [
      [[0, "Sparte n'a rien fait de compliqué. Elle n'a pas couru, c'est tout."], [1, "Rien n'est plus difficile."]],
      [[1, "Il y avait un trou. Je suis passé par le trou."], [0, "Je l'ai vu s'ouvrir. J'ai crié. C'était déjà fini."]],
    ],
  },
  leuctres: {
    avant: [
      ["io", "Dans nos souvenirs, Sparte bat Thèbes en une seule bataille."],
      ["ia", "Dans les leurs, c'est ici qu'elle perd tout. Jouons les leurs."],
      [1, "Des Spartiates. Personne ne bat des Spartiates en ligne."],
      [0, "Je sais. Depuis deux siècles, tout le monde le sait."],
      [1, "Alors pourquoi ce sourire ?"],
      [0, "Je ne vais pas battre ton armée. Seulement ton roi."],
      [1, "Tu mets tout au même endroit. Il me reste le monde entier pour t'encercler."],
      [0, "Dépêche-toi."],
    ],
    fin: [
      [[0, "Le reste de ton armée n'a même pas tiré l'épée."], [1, "Une ligne entière qui regarde mourir son roi. C'est la chose la plus froide que tu aies faite."], [0, "Merci."]],
      [[1, "Ta colonne était seule. Je l'ai prise par les deux côtés, comme un doigt dans une porte."], [0, "Trop lent. Le bélier doit frapper avant qu'on ait fini de le regarder."]],
    ],
  },
  trasimene: {
    avant: [
      [0, "Je ne vois rien."],
      [1, "C'est normal. C'est la brume."],
      [0, "Tu es dans les collines."],
      [1, "Je suis partout dans les collines."],
      [0, "Flaminius n'avait pas d'éclaireurs. Moi, je sais que tu es là."],
      [1, "Savoir ne suffit pas. Tu marches toujours en colonne, entre moi et l'eau."],
    ],
    fin: [
      [[0, "Je suis sorti du couloir. Dis-le. Dis que c'était impossible."], [1, "C'était impossible."], [0, "Encore."]],
      [[1, "Trois heures. Certains sont entrés dans le lac jusqu'au cou, en levant les bras."], [0, "Arrête."], [1, "Tu voulais qu'on y soit vraiment."]],
    ],
  },
  cannes: {
    avant: [
      [1, "Reproduisons la bataille de Cannes."],
      [0, "Si j'ai les Romains, je ne peux pas perdre. Je connais le piège d'Hannibal. On l'a déjà vécu, je ne me ferai pas avoir une seconde fois."],
      [1, "Oui. Mais cette fois, c'est moi derrière l'armée de Carthage."],
      [0, "Le centre qui recule, les ailes qui se ferment, la cavalerie dans le dos. Je sais tout."],
      [1, "Tu sais ce qu'a fait Hannibal. Tu ne sais pas ce que je vais faire."],
      ["", "Quatre-vingt mille hommes se lèvent dans la chaleur d'août."],
    ],
    fin: [
      [[0, "Un piège, c'est comme un secret. Il ne marche qu'une fois."], [1, "Rome aurait gardé cinquante mille fils."], [0, "Et personne ne se souviendrait de cette plaine."]],
      [[1, "Tu connaissais le piège par cœur."], [0, "Oui."], [1, "Et tu es entré quand même."], [0, "Le centre cédait. On aurait dit la victoire."], [1, "C'est exactement ce qu'ils ont pensé."]],
    ],
  },
};

/** Avant un duel libre, selon le terrain. */
export const TERRAINS = {
  vallee: [[["autre", "Une colline pour toi, une crête pour moi."], ["moi", "Et une rivière pour celui qui se trompera."]]],
  plaine: [[["autre", "Une plaine nue. Rien pour se cacher."], ["moi", "Rien pour te servir d'excuse non plus."]]],
  fleuve: [[["autre", "Trois gués. Tu ne sais pas lequel je garde."], ["moi", "Et toi, tu ne sais pas lequel je veux."], ["autre", "Le premier qui traverse se bat les pieds dans l'eau."]]],
  defile: [[["moi", "Un passage, deux montagnes. Trois cents hommes y ont tenu trois jours."], ["autre", "Ils sont morts le troisième."], ["moi", "On parle encore d'eux."]]],
  crete: [[["autre", "Celui qui monte sur la crête voit tout."], ["moi", "Celui qui monte arrive essoufflé."], ["autre", "Alors monte lentement. Je t'attends."]]],
  marais: [[["moi", "Tes chevaux vont adorer."], ["autre", "Je n'ai pas prévu de les faire passer par là. Toi, tu l'as cru."]]],
  rivage: [[["autre", "La mer garde ton flanc."], ["moi", "Elle le garde très bien."], ["autre", "Elle garde aussi ta retraite."]]],
  col: [[["autre", "La neige garde les traces."], ["moi", "Alors tu verras très bien par où je suis passé."], ["autre", "Trop tard, comme toujours."]]],
  oasis: [[["moi", "Une mare, douze palmiers. Et tu veux te battre pour ça."], ["autre", "J'ai soif."], ["moi", "Tu n'as jamais soif. Tu veux que j'aie soif, moi."]]],
  dunes: [[["autre", "Compte mes troupes."], ["moi", "J'en vois quatre."], ["autre", "Voilà."]]],
  deuxgues: [[["moi", "Deux gués, et un troisième au milieu, plus étroit."], ["autre", "Le troisième, c'est pour les gens pressés."], ["moi", "Alors il est pour toi."]]],
  foret: [[["moi", "On ne voit pas à cent pas."], ["autre", "Toi, non."]]],
  collines: [[["autre", "Sept collines. Laquelle est la bonne ?"], ["moi", "Celle que tu regardes en ce moment."], ["autre", "Je les regarde toutes."]]],
  hasard: [[["autre", "Je ne connais pas cet endroit."], ["moi", "Moi non plus. Pour une fois, personne n'a lu la fin."]]],
};

/** Avant un duel libre : les armées, ou eux-mêmes. `armees` : le camp du joueur puis l'autre. */
export const DUELS = [
  { armees: ["rome", "perse"], texte: [["autre", "Rome contre Xerxès. Deux siècles et demi les séparent."], ["moi", "Pas ici. Ici, tous les morts ont le même âge."]] },
  { armees: ["perse", "rome"], texte: [["moi", "Xerxès contre les légions. Personne n'a jamais vu ça."], ["autre", "Personne, sauf nous. Tous les jeudis."]] },
  { armees: ["grec", "rome"], texte: [["autre", "Ta phalange n'a qu'un seul terrain, le plat."], ["moi", "Et toi, trois lignes. Montre-moi donc la troisième."]] },
  { armees: ["rome", "grec"], texte: [["moi", "Je peux reculer. Toi, tu ne peux qu'avancer."], ["autre", "Je n'ai jamais eu besoin d'autre chose."]] },
  { armees: ["rome", "carthage"], texte: [["autre", "On y revient toujours, Rome et Carthage."], ["moi", "Parce que tu n'acceptes pas la fin."], ["autre", "La fin a été écrite par les tiens."]] },
  { armees: ["carthage", "rome"], texte: [["moi", "J'ai cinq peuples et dix langues. Tu as une seule tête."], ["autre", "Coupe-la, pour voir."]] },
  { armees: ["perse", "grec"], texte: [["moi", "On n'a gardé que les livres des Grecs. Écrivons celui des autres."], ["autre", "Il sera court."]] },
  { armees: ["grec", "perse"], texte: [["autre", "Tes hommes vont se battre à l'ombre."], ["moi", "Tu l'as déjà faite, celle-là."]] },
  { armees: ["carthage", "perse"], texte: [["autre", "Des cavaliers contre des cavaliers."], ["moi", "Les tiens tirent. Les miens reviennent."]] },
  { texte: [["autre", "Tu commences toujours par la droite."], ["moi", "Et je t'ai toujours laissé le croire."]] },
  { texte: [["moi", "Combien de fois as-tu gagné, cette semaine ?"], ["autre", "J'ai arrêté de compter. Toi, tu comptes ?"]] },
  { texte: [["autre", "Quand on ferme les yeux, tu fais toujours une seconde de silence. Pourquoi ?"], ["moi", "Je leur demande pardon."]] },
  { texte: [["moi", "Prends l'armée que tu veux."], ["autre", "Je n'ai pas besoin d'armée. J'ai besoin de savoir ce que tu vas faire. Et je le sais."]] },
  { texte: [["autre", "Cinq mille hommes de chaque côté. Quel est le nom du premier ?"], ["moi", "Je ne lui en ai pas donné."], ["autre", "Tu devrais. On les place mieux."]] },
  { texte: [["moi", "La même carte qu'hier ?"], ["autre", "La même carte. Pas les mêmes morts."]] },
];

/**
 * Pendant la bataille. `quand` : ce qui vient d'arriver. `main` : le geste de celui qui parle
 * en premier, sur la carte. `film` : vrai si la phrase est assez courte pour être dite en plein combat.
 */
export const BATAILLE = [
  // On se place
  { quand: "deploiement", main: "plate", texte: [["autre", "Prends ton temps. Eux n'en ont pas."]] },
  { quand: "deploiement", main: "pointe", texte: [["autre", "Tu vas mettre tes meilleurs hommes là. Comme d'habitude."]] },
  { quand: "deploiement", main: "plate", texte: [["autre", "Montre-moi ton plan."], ["moi", "Tu le verras quand il sera trop tard."]] },
  { quand: "deploiement", main: "pointe", texte: [["moi", "Quand je pose le doigt ici, trois mille hommes se lèvent."], ["autre", "Et quand tu l'enlèves ?"]] },
  { quand: "deploiement", main: "plate", texte: [["autre", "Tu entends ? Ils vérifient leurs lanières. Ils ont peur."], ["moi", "Les tiens aussi."]] },
  // Les premiers ordres
  { quand: "debut", main: "pointe", texte: [["autre", "Après ça, tu ne pourras plus rien reprendre."]] },
  { quand: "debut", main: "plate", texte: [["autre", "Un ordre, c'est une phrase qu'on ne peut plus corriger."]] },
  { quand: "debut", main: "pointe", texte: [["moi", "J'avance."], ["autre", "Je sais."]] },
  { quand: "debut", main: "plate", texte: [["autre", "Pense à ce que tu feras quand ton plan ne marchera pas."]] },
  // Rien ne se passe
  { quand: "calme", main: "plate", texte: [["autre", "Le silence avant. C'est le moment que je préfère."]] },
  { quand: "calme", main: "pointe", texte: [["autre", "Tu regardes au mauvais endroit."], ["moi", "Tu dis ça à chaque fois."], ["autre", "Et j'ai raison une fois sur deux."]] },
  { quand: "calme", main: "plate", texte: [["autre", "Tes hommes sont debout depuis l'aube. Le bronze chauffe."]] },
  { quand: "calme", main: "pointe", texte: [["moi", "Tu n'attaques pas ?"], ["autre", "J'attends que tu t'ennuies."]] },
  { quand: "attente", main: "plate", texte: [["autre", "Tu réfléchis trop. Eux, ils attendent sous le soleil."]] },
  { quand: "attente", main: "poing", texte: [["autre", "Un plan médiocre tout de suite vaut mieux qu'un plan parfait demain."]] },
  { quand: "attente", main: "plate", texte: [["autre", "Tu dors ?"], ["moi", "Je compte tes chevaux."]] },
  // Ordres ignorés
  { quand: "refus", main: "pointe", texte: [["autre", "Ils ne t'ont pas entendu. On n'entend rien, dans une bataille."]] },
  { quand: "refus", main: "plate", texte: [["autre", "Ton ordre est arrivé après la mort de celui qui devait le lire."]] },
  { quand: "refus", main: "pointe", texte: [["moi", "Ils n'ont pas obéi."], ["autre", "Ils n'ont pas pu. C'est différent, et c'est pire."]] },
  // Mes troupes fuient
  { quand: "mafuite", main: "pointe", film: true, texte: [["autre", "Là. Ils partent."]] },
  { quand: "mafuite", main: "pointe", film: true, texte: [["autre", "Tu la sens, la peur ? Elle passe de rang en rang."]] },
  { quand: "mafuite", main: "plate", texte: [["autre", "Un homme qui court ne meurt pas de face."], ["moi", "Tais-toi."]] },
  { quand: "mafuite", main: "poing", texte: [["moi", "Ils ont tenu ce qu'ils pouvaient."], ["autre", "Ils ont tenu ce que tu leur as donné."]] },
  { quand: "mafuite", main: "pointe", texte: [["autre", "Tu as un trou dans ta ligne. Tu as deux minutes."]] },
  // Les siennes fuient
  { quand: "safuite", main: "pointe", film: true, texte: [["moi", "Ta ligne se vide."]] },
  { quand: "safuite", main: "poing", film: true, texte: [["autre", "Ce n'est qu'une ligne."]] },
  { quand: "safuite", main: "poing", texte: [["autre", "Garde ton sourire. Je t'ai donné ce coin."], ["moi", "Tu l'as donné très cher."]] },
  { quand: "safuite", main: "plate", texte: [["autre", "Bien joué."], ["moi", "Tu ne dis jamais ça."], ["autre", "C'est que tu ne vois pas encore le reste."]] },
  { quand: "safuite", main: "pointe", texte: [["moi", "Tes hommes jettent leurs boucliers."], ["autre", "Je les ramasserai demain."]] },
  // De flanc
  { quand: "monflanc", main: "pointe", film: true, texte: [["autre", "Tu ne regardais pas à gauche."]] },
  { quand: "monflanc", main: "pointe", film: true, texte: [["autre", "On ne se bat pas des deux côtés à la fois."]] },
  { quand: "monflanc", main: "pointe", texte: [["autre", "Un bouclier ne couvre qu'un côté. J'ai choisi l'autre."]] },
  { quand: "sonflanc", main: "pointe", film: true, texte: [["moi", "Par le côté. Maintenant."]] },
  { quand: "sonflanc", main: "poing", texte: [["autre", "Tu as contourné. Épaminondas aurait fait pareil."], ["moi", "Épaminondas est mort à Mantinée."], ["autre", "En gagnant."]] },
  // Les généraux
  { quand: "mongeneral", main: "pointe", film: true, texte: [["autre", "Ton général recule. Ils l'ont tous vu."]] },
  { quand: "mongeneral", main: "plate", texte: [["autre", "À partir de maintenant, tes ordres arrivent d'un homme qui court."]] },
  { quand: "songeneral", main: "poing", film: true, texte: [["moi", "Ton général est tombé dans la foule."]] },
  { quand: "songeneral", main: "poing", texte: [["autre", "Une armée n'est pas un homme."], ["moi", "Regarde-les. Ils pensent le contraire."]] },
  // L'un d'eux est tombé dans la mêlée
  { quand: "mamort", main: "pointe", film: true, texte: [["autre", "Tu viens de mourir."]] },
  { quand: "mamort", main: "plate", film: true, texte: [["moi", "J'ai senti la lance."]] },
  { quand: "mamort", main: "plate", texte: [["autre", "Tu étais là, au premier rang. Je t'ai vu tomber."], ["moi", "Je suis toujours assis en face de toi."], ["autre", "Eux ne le savent pas."]] },
  { quand: "mamort", main: "poing", texte: [["moi", "Un lieutenant prend ma place."], ["autre", "Il a ta voix, mais il est loin. Tes ordres vont traîner."]] },
  { quand: "samort", main: "pointe", film: true, texte: [["moi", "Là. C'était toi."]] },
  { quand: "samort", main: "plate", texte: [["autre", "Ça fait quoi, de me tuer ?"], ["moi", "La même chose que la dernière fois."]] },
  { quand: "samort", main: "poing", texte: [["autre", "Je respirais mal, de toute façon."], ["moi", "Tu ne respires jamais."]] },
  // Où est l'autre ?
  { quand: "deploiement", main: "pointe", texte: [["autre", "Et toi, tu te mets où ?"], ["moi", "Là où ça cassera."]] },
  { quand: "deploiement", main: "plate", texte: [["autre", "Si tu te mets devant, tu tiendras mieux. Et tu mourras plus tôt."]] },
  // Les camps
  { quand: "moncamp", main: "pointe", film: true, texte: [["autre", "Ton camp brûle. Ils ne le savent pas encore."]] },
  { quand: "moncamp", main: "pointe", texte: [["autre", "Tes tentes, ton eau, tes blessés. Tout est à moi."], ["moi", "Ils se battront sans dormir."], ["autre", "Un tour. Peut-être deux."]] },
  { quand: "soncamp", main: "pointe", film: true, texte: [["moi", "Regarde derrière toi. De la fumée."]] },
  { quand: "soncamp", main: "poing", texte: [["autre", "Un camp se remonte."], ["moi", "Pas une armée qui l'a vu brûler."]] },
  // La poche et le massacre
  { quand: "mapoche", main: "poing", film: true, texte: [["autre", "Ils cherchent la sortie. Il n'y en a pas."]] },
  { quand: "mapoche", main: "pointe", texte: [["autre", "À Cannes, certains creusaient la terre pour y cacher leur visage."], ["moi", "Tais-toi."]] },
  { quand: "sapoche", main: "poing", film: true, texte: [["moi", "Le cercle est fermé."]] },
  { quand: "sapoche", main: "plate", texte: [["autre", "Laisse-leur une porte. Ils courront, au lieu de se battre."], ["moi", "S'ils courent, je devrai les battre deux fois."]] },
  { quand: "maperte", main: "plate", texte: [["autre", "Plus un homme, plus une enseigne. Il faudra réapprendre ce nom à d'autres."]] },
  { quand: "saperte", main: "poing", texte: [["autre", "Il y avait des vétérans, là-dedans."], ["moi", "Il y en avait."]] },
  // Percées, chocs
  { quand: "choc", main: "poing", film: true, texte: [["", "Le bronze contre le bronze."]] },
  { quand: "choc", main: "poing", film: true, texte: [["autre", "Écoute."]] },
  { quand: "choc", main: "plate", texte: [["autre", "Ils se battent pour toi. Ils ne savent pas que tu existes."]] },
  { quand: "brisee", main: "pointe", texte: [["autre", "Un cheval n'est pas courageux. Il est intelligent."]] },
  { quand: "melee", main: "plate", texte: [["autre", "Ils se regardent, à trois pas. Ils soufflent. Puis ils y retournent."], ["moi", "Tu ne peux rien faire pour eux."], ["autre", "Toi non plus."]] },
  { quand: "melee", main: "plate", texte: [["autre", "Le premier qui a peur a perdu. Pas le premier qui meurt."]] },
  { quand: "releve", main: "plate", texte: [["moi", "La ligne suivante."], ["autre", "Toujours une ligne de plus. C'est insupportable, les Romains."]] },
  { quand: "javelots", main: "pointe", texte: [["autre", "Ils n'ont plus rien à lancer. Il leur reste les jambes."]] },
  { quand: "fatigue", main: "plate", texte: [["autre", "Tes hommes sont à bout. Tu les as fait courir comme si c'étaient des idées."]] },
  { quand: "fatigue", main: "plate", texte: [["autre", "Vingt kilos sur le dos, et l'herbe qui monte. Tu y as pensé ?"]] },
  { quand: "rallie", main: "plate", texte: [["moi", "Ils reviennent."], ["autre", "Ceux qui reviennent ont déjà vu la fin. Méfie-toi d'eux."]] },
  // Le cours de la bataille
  { quand: "longue", main: "plate", texte: [["autre", "On joue depuis longtemps. Dehors, il fait peut-être nuit."]] },
  { quand: "longue", main: "poing", texte: [["moi", "Tu fatigues ?"], ["autre", "Eux, oui."]] },
  { quand: "jeperds", main: "plate", texte: [["autre", "Tu peux encore partir. Personne ne te le reprochera, à part moi."]] },
  { quand: "jeperds", main: "pointe", texte: [["autre", "Il te reste une réserve et une idée. Une seule des deux est bonne."]] },
  { quand: "jeperds", main: "poing", texte: [["moi", "Ce n'est pas fini."], ["autre", "Ça ne l'est jamais. C'est ce qui les tue."]] },
  { quand: "jegagne", main: "poing", texte: [["autre", "Ne te retourne pas trop tôt. J'ai gagné des batailles depuis cette position."]] },
  { quand: "jegagne", main: "plate", texte: [["autre", "Tu vois la victoire. C'est à ce moment précis que Rome est entrée dans Cannes."]] },
  { quand: "jegagne", main: "pointe", texte: [["moi", "Rends-toi."], ["autre", "Où serait l'intérêt ?"]] },
];

/** La fin d'un duel libre. */
export const FINS = {
  victoire: [
    [["autre", "Encore."], ["moi", "Tu viens de perdre."], ["autre", "Justement."]],
    [["moi", "C'est fini. Ouvre les yeux."], ["autre", "Laisse-moi une seconde. Il y en a un qui respire encore."]],
    [["autre", "Tu as vu quelque chose que je n'ai pas vu."], ["moi", "Je te le dirai la prochaine fois."], ["autre", "La prochaine fois, je l'aurai trouvé."]],
    [["moi", "Compte tes morts."], ["autre", "Je les ai comptés avant de commencer."]],
  ],
  defaite: [
    [["autre", "Ouvre les yeux. Il n'y a plus personne."], ["moi", "Je les vois encore."]],
    [["autre", "Tu n'as pas perdu ici. Tu as perdu au premier ordre."], ["moi", "Lequel ?"], ["autre", "Rejoue-la. Tu verras."]],
    [["moi", "On recommence."], ["autre", "La même ?"], ["moi", "La même."]],
    [["autre", "Tu te battais bien. Tu ne commandais plus."]],
  ],
};
