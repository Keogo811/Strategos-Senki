// Les batailles réelles (la suite est dans suite.js, les moments dans moments.js). Des données seulement : où sont les troupes au premier matin.
// `hommes` : le vrai nombre, d'après les sources ou, quand elles exagèrent, d'après les historiens.
// `echelle` : combien d'hommes représente chaque soldat du simulateur. Les forces ne sont pas
// rapprochées : si c'était inégal, c'est inégal ici aussi. Chaque chiffre est justifié dans SOURCES.md.
// `plan` : ce qu'a fait le vrai général. Ia le connaît, et un test vérifie que l'histoire peut se répéter.
// `ligne` : des troupes côte à côte, de la gauche à la droite du général ; leur place est calculée.
// `recit` : ce qui s'est passé. `doute` : ce que les historiens discutent, ou ce qu'on a simplifié.
// `camp` : où sont les tentes. `zone` : où l'on peut se déployer.
// `droite` se lit depuis le général : un nombre négatif, c'est sa gauche.

const E = 0, O = Math.PI, S = Math.PI / 2; // regarder vers l'est, l'ouest, le sud de la carte
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]], releve = [["courage", "relever"]], prend = [["releve", "soutenir"], ["courage", "relever"]], plie = [["courage", "replier"]];
const ouest = { fuite: [-1, 0], cap: E }, est = { fuite: [1, 0], cap: O };

import { MOMENTS } from "./moments.js";
import { SUITE } from "./suite.js";
import { UCHRONIES } from "./uchronies.js";

const DEBUT = {
  marathon: {
    nom: "Marathon", echelle: 3, date: "septembre 490 av. J.-C.", an: -490, carte: "marathon", lieu: "Attique",
    accroche: "Une ligne trop longue, un centre trop mince. Et courir quand même.",
    contexte: "Darius envoie une flotte punir Athènes. L'armée perse débarque dans la plaine de Marathon. Athènes n'a que ses hoplites et ceux de Platées : ni archers, ni cavaliers.",
    camps: [
      { nation: "grec", nom: "Athéniens et Platéens", chef: "Miltiade et Callimaque", plan: { nom: "un centre mince, deux ailes fortes", rythme: "assaut", cavalerie: "garde" }, defi: "Tes ailes sont fortes, ton centre est mince. Traverse vite la zone des flèches.",
        ...ouest, x: 470, y: 500, camp: [270, 480], zone: [330, 90, 660, 910], bataille: [
          { ligne: [
            { code: "p1", modele: "hoplites", nom: "Ligne de Platées", hommes: 1000, consignes: flanc },
            { code: "a1", modele: "hoplites", nom: "1re tribu de l'aile gauche", hommes: 1500 },
            { code: "a2", modele: "hoplites", nom: "2e tribu de l'aile gauche", hommes: 1500 },
            { code: "m1", modele: "hoplites", nom: "1re tribu du centre", rangs: 4, hommes: 900, consignes: [["courage", "replier"]] },
            { code: "m2", modele: "hoplites", nom: "2e tribu du centre", rangs: 4, hommes: 900, consignes: [["courage", "replier"]] },
            { code: "d1", modele: "hoplites", nom: "1re tribu de l'aile droite", hommes: 1400 },
            { code: "d2", modele: "hoplites", nom: "2e tribu de l'aile droite", hommes: 1400 },
            { code: "d3", modele: "hoplites", niveau: 2, nom: "Tribu de Callimaque", hommes: 1400, general: true, consignes: flanc },
          ] },
        ] },
      { nation: "perse", nom: "Perses et Saces", chef: "Datis et Artaphernès", plan: { nom: "les flèches d'abord", rythme: "attendre", cavalerie: "garde" }, defi: "Tu es deux fois et demie plus nombreux, et ton centre est ton élite. Arrête leurs ailes avant qu'elles ne se referment.",
        ...est, x: 1060, y: 490, camp: [1215, 520], zone: [820, 200, 1225, 920], bataille: [
          { ligne: [
            { code: "g1", modele: "takabara", niveau: 0, nom: "1re troupe de l'aile gauche", rangs: 20, hommes: 3000, consignes: flanc },
            { code: "g2", modele: "sparabara", niveau: 0, nom: "2e troupe de l'aile gauche", rangs: 20, hommes: 3000 },
            { code: "g3", modele: "sparabara", niveau: 0, nom: "3e troupe de l'aile gauche", rangs: 20, hommes: 3000 },
            { code: "s1", modele: "immortels", niveau: 2, nom: "Garde perse du centre", rangs: 18, hommes: 3000, general: true },
            { code: "s2", modele: "saces", niveau: 1, nom: "Ligne de Saces du centre", rangs: 12, hommes: 3000 },
            { code: "d1", modele: "sparabara", niveau: 0, nom: "1re troupe de l'aile droite", rangs: 20, hommes: 3000 },
            { code: "d2", modele: "sparabara", niveau: 0, nom: "2e troupe de l'aile droite", rangs: 20, hommes: 3000 },
            { code: "d3", modele: "takabara", niveau: 0, nom: "3e troupe de l'aile droite", rangs: 20, hommes: 3000, consignes: flanc },
          ] },
          { code: "t1", modele: "takabara", nom: "Troupe d'éclaireurs", hommes: 1000, devant: 55, droite: 0, consignes: esquive },
        ] },
    ],
    recit: "Les Athéniens étirent leur ligne pour ne pas être débordés, quitte à n'avoir que peu de rangs au centre. Ils avancent au pas de course. Le centre cède, les Perses poursuivent. Mais les deux ailes gagnent, se referment et prennent les vainqueurs par-derrière. 192 morts athéniens, 6 400 chez les Perses d'après Hérodote.",
    lecon: "Un centre faible peut suffire, s'il tient assez longtemps pour que les ailes finissent.",
    source: "Hérodote, 6.111-117",
    doute: "Hérodote ne parle pas de la cavalerie perse ce jour-là : nous l'avons laissée hors du champ. Il dit que le centre perse était le meilleur : nos ailes perses sont donc des recrues. Les huit stades au pas de course, avec des boucliers, sont très discutés. Les anciens comptent jusqu'à 200 000 Perses ; les historiens, plutôt 25 000 : c'est notre choix.",
  },

  platees: {
    nom: "Platées", echelle: 10, date: "août 479 av. J.-C.", an: -479, carte: "platees", lieu: "Béotie",
    accroche: "Onze jours face à face. Celui qui traverse le fleuve a perdu.",
    contexte: "Xerxès est reparti, mais Mardonios garde le meilleur de son armée. Les cités grecques sont unies, pour une fois. Les deux armées s'observent de part et d'autre de l'Asopos.",
    camps: [
      { nation: "grec", nom: "Ligue des Grecs", chef: "Pausanias", plan: { nom: "tenir la hauteur", rythme: "attendre", cavalerie: "garde" }, defi: "Garde tes hauteurs. Les cavaliers perses te cherchent sur la plaine, ne la leur donne pas.",
        ...ouest, x: 440, y: 470, camp: [240, 480], zone: [180, 90, 760, 920], bataille: [
          { ligne: [
            { code: "a1", modele: "hoplites", niveau: 2, nom: "1re ligne d'Athéniens", hommes: 4000, consignes: flanc },
            { code: "a2", modele: "hoplites", niveau: 2, nom: "2e ligne d'Athéniens", hommes: 4000 },
            { code: "m1", modele: "hoplites", nom: "Ligne de Mégare", hommes: 3000 },
            { code: "m4", modele: "hoplites", nom: "1re ligne des petites cités", hommes: 4100 },
            { code: "m5", modele: "hoplites", nom: "2e ligne des petites cités", hommes: 4100 },
            { code: "m3", modele: "hoplites", nom: "Ligne de Sicyone", hommes: 3000 },
            { code: "m2", modele: "hoplites", nom: "Ligne de Corinthe", hommes: 5000 },
            { code: "t1", modele: "hoplites", niveau: 2, nom: "Ligne de Tégée", hommes: 1500 },
            { code: "l2", modele: "hoplites", niveau: 2, nom: "Ligne des périèques", hommes: 5000 },
            { code: "l1", modele: "spartiates", niveau: 3, nom: "Ligne de Spartiates", hommes: 5000, general: true, consignes: flanc },
          ] },
          { code: "h1", modele: "psiloi", nom: "1re troupe d'hilotes", rangs: 25, hommes: 17500, devant: 50, droite: 180, consignes: esquive },
          { code: "h2", modele: "psiloi", nom: "2e troupe d'hilotes", rangs: 25, hommes: 17500, devant: -48, droite: 170, consignes: esquive },
          { code: "v1", modele: "psiloi", nom: "1re troupe d'hommes légers", rangs: 25, hommes: 17250, devant: 50, droite: -120, consignes: esquive },
          { code: "v2", modele: "psiloi", nom: "2e troupe d'hommes légers", rangs: 25, hommes: 17250, devant: -48, droite: -100, consignes: esquive },
        ] },
      { nation: "perse", nom: "Armée de Mardonios", chef: "Mardonios", plan: { nom: "traverser et frapper", rythme: "assaut", cavalerie: "cavaliers" }, defi: "Use-les avec tes flèches et tes cavaliers. Ne te jette pas sur leurs lances.",
        ...est, x: 1170, y: 500, camp: [1470, 500], zone: [980, 80, 1540, 920], bataille: [
          { ligne: [
            { code: "i1", modele: "immortels", niveau: 2, materiel: 2, nom: "Garde de Mardonios", rangs: 20, hommes: 10000, general: true, consignes: [["voisine", "soutenir"]] },
            { code: "s1", modele: "sparabara", nom: "1re ligne de Perses", rangs: 20, hommes: 10000 },
            { code: "s5", modele: "sparabara", nom: "2e ligne de Perses", rangs: 20, hommes: 10000 },
            { code: "s2", modele: "sparabara", nom: "Ligne de Mèdes", rangs: 25, hommes: 15000 },
            { code: "s3", modele: "sparabara", nom: "Ligne de Bactriens", rangs: 20, hommes: 10000 },
            { code: "s4", modele: "indiens", nom: "Ligne d'Indiens", rangs: 20, hommes: 7500 },
            { code: "s6", modele: "saces", niveau: 2, nom: "Ligne de Saces", rangs: 20, hommes: 7500 },
            { code: "b2", modele: "hoplites", niveau: 0, nom: "Ligne des autres Grecs", rangs: 16, hommes: 10000, depart: { moral: 0.75 } },
            { code: "b1", modele: "hoplites", nom: "Ligne de Thébains", rangs: 16, hommes: 10000, consignes: flanc },
          ] },
          { code: "a1", modele: "asabari", nom: "1re troupe d'asabari", rangs: 6, hommes: 2500, devant: 20, droite: -318, consignes: esquive },
          { code: "a2", modele: "asabari", nom: "2e troupe d'asabari", rangs: 6, hommes: 2500, devant: -25, droite: -330, consignes: esquive },
          { code: "a3", modele: "asabari", nom: "3e troupe d'asabari", rangs: 6, hommes: 2500, devant: 20, droite: 318, consignes: esquive },
          { code: "a4", modele: "cavalierssaces", niveau: 2, nom: "Troupe de cavaliers saces", rangs: 6, hommes: 2500, devant: -25, droite: 330, consignes: esquive },
        ] },
    ],
    recit: "La cavalerie perse coupe l'eau des Grecs, qui reculent de nuit et en désordre. Au matin, Mardonios croit à une fuite et traverse le fleuve. Les Spartiates, isolés, attendent sous les flèches, puis chargent. On se bat au mur d'osier, puis au corps à corps. Mardonios tombe, et son armée avec lui.",
    lecon: "La patience est une arme. Le premier qui se croit vainqueur sort de sa position.",
    source: "Hérodote, 9.19-70",
    doute: "Les effectifs d'Hérodote pour les Perses sont jugés impossibles : 300 000 hommes, sans les Grecs alliés. Les historiens vont de 40 000 à 120 000, nous en mettons 100 000. Pour les Grecs, nous suivons Hérodote cité par cité ; beaucoup doutent que ses 69 500 hommes légers se soient vraiment battus. Notre carte montre la position au bord de l'Asopos, pas la retraite de nuit.",
  },

  delion: {
    nom: "Délion", echelle: 2, date: "novembre 424 av. J.-C.", an: -424, carte: "delion", lieu: "Béotie",
    accroche: "Vingt-cinq rangs d'un côté. Et deux escadrons cachés derrière une colline.",
    contexte: "Les Athéniens viennent de fortifier un temple en terre béotienne et rentrent chez eux. Le soir tombe. Pagondas de Thèbes convainc les siens d'attaquer maintenant. Une hauteur sépare les deux armées.",
    camps: [
      { nation: "grec", nom: "Athéniens", chef: "Hippocrate", plan: { nom: "toute la ligne au pas de course", rythme: "assaut", cavalerie: "garde" }, defi: "Ton aile droite peut gagner vite. Mais ta gauche fait face à vingt-cinq rangs de Thébains.",
        ...ouest, x: 610, y: 500, camp: [250, 500], zone: [240, 170, 760, 850], bataille: [
          { ligne: Array.from({ length: 7 }, (_, i) => ({ code: `h${i + 1}`, modele: "hoplites", hommes: 1000, nom: `${i + 1}${i ? "e" : "re"} tribu d'Athènes`, general: i === 3, consignes: i === 0 || i === 6 ? flanc : [] })) },
          { code: "c1", modele: "hippeis", nom: "1re troupe d'hippeis", hommes: 300, devant: -10, droite: -282 },
          { code: "c2", modele: "hippeis", nom: "2e troupe d'hippeis", hommes: 300, devant: -10, droite: 282 },
        ] },
      { nation: "grec", nom: "Béotiens", chef: "Pagondas", plan: { nom: "la droite profonde et des cavaliers cachés", rythme: "assaut", cavalerie: "flanc" }, defi: "Laisse ta droite profonde enfoncer la ligne. Garde des cavaliers derrière la crête.",
        ...est, x: 1120, y: 500, camp: [1500, 500], zone: [960, 170, 1540, 850], bataille: [
          { centre: 35, ligne: [
            ...["d'Orchomène", "de Tanagra", "de Thespies", "de Coronée", "du lac Copaïs", "d'Haliarte"].map((v, i) => ({ code: `g${i + 1}`, modele: "hoplites", nom: `Ligne ${v}`, hommes: 750, consignes: i ? [] : flanc })),
            { code: "t2", modele: "hoplites", nom: "2e colonne des Thébains", rangs: 25, hommes: 1250, devant: -10, general: true },
            { code: "t1", modele: "hoplites", nom: "Colonne des Thébains", rangs: 25, hommes: 1250, devant: -10 },
          ] },
          { code: "p1", modele: "peltastes", nom: "Troupe de peltastes", hommes: 500, devant: 42, droite: 40, consignes: esquive },
          { code: "s1", modele: "psiloi", nom: "1re troupe de psiloi", rangs: 30, hommes: 5000, devant: -130, droite: 250, consignes: esquive },
          { code: "s2", modele: "psiloi", nom: "2e troupe de psiloi", rangs: 30, hommes: 5000, devant: -110, droite: -240, consignes: esquive },
          { code: "c1", modele: "hippeis", nom: "1re troupe d'hippeis", rangs: 5, hommes: 500, devant: -70, droite: 285 },
          { code: "c2", modele: "hippeis", nom: "2e troupe d'hippeis", rangs: 5, hommes: 500, devant: -10, droite: -240 },
        ] },
    ],
    recit: "À droite, les Thébains sur vingt-cinq rangs repoussent les Athéniens pas à pas. À gauche, les Athéniens encerclent les Thespiens, au point que certains, dans la confusion, s'entretuent. Alors Pagondas envoie deux escadrons contourner la hauteur sans être vus. En les voyant surgir, l'aile victorieuse croit qu'une autre armée arrive, et s'enfuit.",
    lecon: "Une petite réserve que l'ennemi n'a pas vue vaut plus que beaucoup d'hommes qu'il attend.",
    source: "Thucydide, 4.89-101",
    doute: "Les ravins ont empêché les ailes de se battre d'après Thucydide. Leur place exacte est inconnue : nous les avons mis aux deux bords. Il ne dit pas combien de cavaliers athéniens étaient présents : nous en mettons 600.",
  },

  mantinee: {
    nom: "Mantinée", echelle: 2, date: "août 418 av. J.-C.", an: -418, carte: "mantinee", lieu: "Arcadie",
    accroche: "Deux armées qui glissent vers la droite. Et un ordre donné trop tard.",
    contexte: "Argos, Mantinée et Athènes se liguent contre Sparte, au cœur du Péloponnèse. Le roi Agis veut effacer un hiver de honte. C'est la plus grande bataille entre Grecs depuis longtemps.",
    camps: [
      { nation: "grec", nom: "Spartiates et alliés", chef: "Agis, roi de Sparte", plan: { nom: "avancer lentement, au son des flûtes", rythme: "assaut", cavalerie: "garde" }, defi: "Ta gauche sera débordée. Renforce-la avant le premier tour, pas pendant.",
        ...ouest, x: 500, y: 500, camp: [230, 520], zone: [200, 150, 700, 860], bataille: [
          { ligne: [
            { code: "k1", modele: "skirites", niveau: 2, nom: "Troupe de Skirites", rangs: 8, hommes: 600, consignes: flanc },
            { code: "b1", modele: "hoplites", niveau: 3, nom: "1re ligne des hommes de Brasidas", hommes: 1000, consignes: flanc },
            { code: "b2", modele: "hoplites", niveau: 2, nom: "2e ligne des hommes de Brasidas", hommes: 1000 },
            ...[0, 1, 2, 3].map((i) => ({ code: `s${i + 1}`, modele: "spartiates", niveau: 2, hommes: 896, nom: `${i + 1}${i ? "e" : "re"} ligne de Spartiates`, general: i === 2 })),
            { code: "r1", modele: "hoplites", nom: "Ligne d'Arcadiens", hommes: 1500 },
            { code: "r2", modele: "hoplites", nom: "Ligne de Tégée", hommes: 1500, consignes: flanc },
          ] },
          { code: "c1", modele: "hippeis", niveau: 0, nom: "1re troupe d'hippeis", hommes: 200, devant: -20, droite: -330 },
          { code: "c2", modele: "hippeis", niveau: 0, nom: "2e troupe d'hippeis", hommes: 200, devant: -20, droite: 330 },
        ] },
      { nation: "grec", nom: "Argos, Mantinée, Athènes", chef: "Les stratèges alliés", plan: { nom: "percer par la droite", rythme: "assaut", cavalerie: "garde" }, defi: "Tes mille d'élite peuvent percer. Alors ne pille pas : retourne-toi contre le centre.",
        ...est, x: 1090, y: 500, camp: [1290, 600], zone: [900, 150, 1400, 860], bataille: [
          { ligne: [
            { code: "t1", modele: "hoplites", niveau: 2, nom: "Ligne d'Athènes", hommes: 1000, consignes: flanc },
            { code: "a4", modele: "hoplites", nom: "Ligne d'Ornées", hommes: 500 },
            { code: "a3", modele: "hoplites", nom: "Ligne de Cléones", hommes: 500 },
            { code: "a2", modele: "hoplites", nom: "2e ligne d'Argos", hommes: 1750 },
            { code: "a1", modele: "hoplites", nom: "1re ligne d'Argos", hommes: 1750 },
            { code: "e1", modele: "epilectes", niveau: 3, nom: "Ligne des mille d'Argos", hommes: 1000, general: true, consignes: [["recule", "charger"]] },
            { code: "m3", modele: "hoplites", nom: "Ligne d'Arcadiens alliés", hommes: 500 },
            { code: "m2", modele: "hoplites", niveau: 2, nom: "2e ligne de Mantinée", hommes: 750 },
            { code: "m1", modele: "hoplites", niveau: 2, nom: "1re ligne de Mantinée", hommes: 750, consignes: flanc },
          ] },
          { code: "c1", modele: "hippeis", nom: "Troupe d'hippeis d'Athènes", hommes: 300, devant: -12, droite: -330 },
        ] },
    ],
    recit: "Chaque armée dérive vers sa droite. Agis voit sa gauche débordée et ordonne à deux compagnies de combler le vide : leurs officiers refusent, il est trop tard. Les Mantinéens et les mille d'Argos s'engouffrent dans le trou. Mais au centre, les Argiens lâchent pied avant même le choc, et Sparte se retourne contre les vainqueurs.",
    lecon: "Ce qu'on n'a pas prévu avant ne s'improvise pas sous les lances.",
    source: "Thucydide, 5.66-74",
    doute: "Thucydide calcule les effectifs de Sparte lui-même et avoue son incertitude : la cité cachait ses nombres. Il trouve son armée plus grande que l'autre, sans donner de total : nos 9 600 hommes contre 8 800 sont une reconstitution.",
  },

  leuctres: {
    nom: "Leuctres", echelle: 2, date: "juillet 371 av. J.-C.", an: -371, carte: "leuctres", lieu: "Béotie",
    accroche: "Écraser la tête du serpent, et refuser tout le reste.",
    contexte: "Sparte domine la Grèce et ne perd jamais une bataille rangée. Thèbes est moins nombreuse. Épaminondas décide de frapper là où personne ne frappe : du côté du roi.",
    camps: [
      { nation: "grec", nom: "Thébains", chef: "Épaminondas et Pélopidas", plan: { nom: "écraser la tête du serpent", rythme: "assaut", axe: "gauche", cavalerie: "cavaliers" }, defi: "Ta gauche est un bélier. Tout le reste doit seulement ne pas se battre.",
        ...ouest, x: 540, y: 500, camp: [150, 500], zone: [300, 120, 700, 880], bataille: [
          { code: "b1", modele: "sacre", niveau: 3, nom: "Troupe du Bataillon sacré", hommes: 300, devant: 12, droite: -254, consignes: flanc },
          { code: "t1", modele: "hoplites", niveau: 2, nom: "Colonne des Thébains", rangs: 50, hommes: 3700, devant: -26, droite: -216, general: true },
          ...[-150, -95, -40, 15].map((d, i) => ({ code: `m${i + 1}`, modele: "hoplites", nom: `${i + 1}${i ? "e" : "re"} ligne de Béotiens`, hommes: 500, devant: -45 - i * 22, droite: d, consignes: [["approche", "replier"]] })),
          { code: "c1", modele: "hippeis", niveau: 2, nom: "1re troupe d'hippeis", hommes: 350, devant: 60, droite: -230 },
          { code: "c2", modele: "hippeis", niveau: 2, nom: "2e troupe d'hippeis", hommes: 350, devant: 60, droite: -150 },
        ] },
      { nation: "grec", nom: "Spartiates et alliés", chef: "Cléombrote, roi de Sparte", plan: { nom: "envelopper par la droite", rythme: "avancer", axe: "droite", cavalerie: "cavaliers" }, defi: "Leur colonne est étroite. Enveloppe-la avant qu'elle ne t'atteigne.",
        ...est, x: 1070, y: 500, camp: [1450, 500], zone: [900, 120, 1300, 880], bataille: [
          { ligne: [
            ...[6, 5, 4, 3, 2, 1].map((n) => ({ code: `a${n}`, modele: "hoplites", nom: `${n}${n > 1 ? "e" : "re"} ligne d'alliés`, rangs: 12, hommes: n === 6 ? 1300 : 1280, depart: { moral: 0.82 }, consignes: [["voisine", "replier"]] })),
            ...[4, 3, 2, 1].map((n) => ({ code: `s${n}`, modele: "spartiates", niveau: 2, nom: `${n}${n > 1 ? "e" : "re"} ligne de Spartiates`, rangs: 12, hommes: 575, general: n === 2, consignes: n > 1 ? [] : flanc })),
          ] },
          { code: "c1", modele: "hippeis", nom: "1re troupe d'hippeis", hommes: 500, niveau: 0, devant: 60, droite: 200, depart: { cohesion: 0.7, moral: 0.85 } },
          { code: "c2", modele: "hippeis", nom: "2e troupe d'hippeis", hommes: 500, niveau: 0, devant: 60, droite: 60, depart: { cohesion: 0.7, moral: 0.85 } },
          { code: "p1", modele: "peltastes", nom: "Troupe de mercenaires", hommes: 400, devant: 40, droite: -110, consignes: esquive },
        ] },
    ],
    recit: "Épaminondas masse sa gauche sur cinquante rangs, face au roi, et laisse sa droite en arrière. La cavalerie spartiate, mauvaise, est rejetée dans sa propre ligne. Le bélier frappe. Cléombrote tombe. Sur sept cents Spartiates, quatre cents meurent. Les alliés, eux, n'ont presque pas combattu.",
    lecon: "On ne gagne pas partout. On gagne à un seul endroit, le bon, avant que le reste ait eu le temps de compter.",
    source: "Xénophon, Helléniques, 6.4.4-15 ; Plutarque, Pélopidas, 23",
    doute: "Xénophon ne nomme même pas Épaminondas. La ligne « en oblique » vient d'auteurs plus tardifs, et son rôle exact est discuté. Les effectifs viennent de Diodore et de Plutarque : 6 000 hoplites contre 10 000. Le nombre de mercenaires est inconnu.",
  },

  trasimene: {
    nom: "Le lac Trasimène", echelle: 5, date: "21 juin 217 av. J.-C.", an: -217, carte: "trasimene", lieu: "Étrurie",
    accroche: "La brume, un lac, des collines. Une armée entière dans un couloir.",
    contexte: "Le consul Flaminius poursuit Hannibal le long du lac. Il n'a pas envoyé d'éclaireurs. À l'aube, ses légions s'engagent en colonne entre les collines et l'eau. La brume couvre tout, sauf les crêtes.",
    camps: [
      { nation: "rome", nom: "Légions de Flaminius", chef: "Flaminius", plan: { nom: "se battre où l'on est", rythme: "attendre", cavalerie: "garde" }, defi: "Tu es déjà dans le piège. Forme une ligne, vite, et ouvre-toi une sortie vers l'est.",
        x: 700, y: 600, cap: E, fuite: [-1, 0], camp: [90, 650], zone: [200, 545, 1330, 690], bataille: [
          { code: "v1", modele: "velites", nom: "1re troupe de vélites", rangs: 10, hommes: 2000, devant: 430, droite: 0, depart: { cohesion: 0.7 } },
          { code: "h1", modele: "hastati", nom: "1re ligne de hastati", rangs: 15, hommes: 4500, devant: 340, droite: 0, depart: { cohesion: 0.5, moral: 0.8 }, consignes: releve },
          { code: "p1", modele: "principes", nom: "1re ligne de principes", rangs: 15, hommes: 4500, devant: 225, droite: 0, depart: { cohesion: 0.5, moral: 0.8 }, consignes: flanc },
          { code: "h2", modele: "hastati", nom: "2e ligne de hastati", rangs: 15, hommes: 4500, devant: 115, droite: 0, depart: { cohesion: 0.5, moral: 0.8 }, consignes: flanc },
          { code: "p2", modele: "principes", nom: "2e ligne de principes", rangs: 15, hommes: 4500, devant: 5, droite: 0, general: true, depart: { cohesion: 0.5, moral: 0.8 }, consignes: flanc },
          { code: "h3", modele: "hastati", nom: "3e ligne de hastati", rangs: 15, hommes: 4500, devant: -105, droite: 0, depart: { cohesion: 0.5, moral: 0.8 }, consignes: flanc },
          { code: "t1", modele: "triarii", niveau: 2, nom: "Ligne de triarii", rangs: 6, hommes: 1800, devant: -200, droite: 0, depart: { cohesion: 0.6, moral: 0.85 }, consignes: flanc },
          { code: "v2", modele: "velites", nom: "2e troupe de vélites", rangs: 10, hommes: 1700, devant: -290, droite: 0, depart: { cohesion: 0.7 } },
          { code: "c1", modele: "equites", nom: "Troupe d'equites", rangs: 8, hommes: 2000, devant: -385, droite: 0, depart: { cohesion: 0.7 } },
        ] },
      { nation: "carthage", nom: "Armée d'Hannibal", chef: "Hannibal", plan: { nom: "descendre de partout à la fois", rythme: "assaut", cavalerie: "flanc" }, defi: "Ferme les deux bouts du couloir avant de descendre. Tout doit tomber en même temps.",
        x: 740, y: 385, cap: S, fuite: [0, -1], camp: [1500, 500], zone: [60, 190, 1560, 480], bataille: [
          { centre: -70, ligne: [
            { code: "l1", modele: "libyens", niveau: 3, materiel: 2, nom: "1re ligne de Libyens", rangs: 12, hommes: 5500, devant: 40, consignes: flanc },
            { code: "i1", modele: "iberes", niveau: 3, nom: "Ligne d'Ibères", rangs: 10, hommes: 5000, devant: 20, general: true },
            { code: "l2", modele: "libyens", niveau: 3, materiel: 2, nom: "2e ligne de Libyens", rangs: 12, hommes: 5500, devant: 10 },
            { code: "b1", modele: "baleares", niveau: 3, nom: "Troupe de Baléares", rangs: 6, hommes: 2000, devant: 30, consignes: esquive },
            { code: "j1", modele: "lanceurs", niveau: 2, nom: "Troupe de lanceurs", rangs: 12, hommes: 5500, devant: 30, consignes: esquive },
            { code: "g1", modele: "gaulois", nom: "1re bande de Gaulois", rangs: 12, hommes: 5500, devant: 10 },
            { code: "g2", modele: "gaulois", nom: "2e bande de Gaulois", rangs: 12, hommes: 5500, devant: 10 },
            { code: "g3", modele: "gaulois", nom: "3e bande de Gaulois", rangs: 12, hommes: 5500, devant: 10 },
            { code: "c1", modele: "celtiberes", niveau: 3, nom: "1re troupe d'Hasdrubal", rangs: 8, hommes: 3000, devant: 20 },
            { code: "c2", modele: "celtiberes", niveau: 2, nom: "2e troupe d'Hasdrubal", rangs: 8, hommes: 3000, devant: 20 },
            { code: "n1", modele: "numides", niveau: 3, nom: "Troupe de Numides", rangs: 10, hommes: 4000, devant: 20 },
          ] },
        ] },
    ],
    recit: "Hannibal a caché toute son armée dans les collines. Au signal, elle descend de partout à la fois. Les Romains entendent les cris avant de voir l'ennemi. Trois heures durant, ils se battent sans ligne et sans ordres. Flaminius est tué par un cavalier gaulois. Quinze mille morts, certains noyés dans le lac.",
    lecon: "La victoire était acquise avant le premier coup. Éclairer sa route n'est pas de la prudence, c'est de la survie.",
    source: "Polybe, 3.82-85 ; Tite-Live, 22.4-7",
    doute: "L'endroit exact au bord du lac est discuté, et les deux récits ne s'accordent pas sur tout. Rome y avait 25 000 à 30 000 hommes selon les historiens ; Polybe compte 15 000 morts et autant de prisonniers, nous suivons Polybe.",
  },

  cannes: {
    nom: "Cannes", echelle: 10, date: "2 août 216 av. J.-C.", an: -216, carte: "cannes", lieu: "Apulie",
    accroche: "La plus grande armée que Rome ait levée. Au bout de la journée, il n'en reste rien.",
    contexte: "Rome veut en finir. Huit légions et leurs alliés, plus de quatre-vingt mille hommes, contre cinquante mille. Varron commande ce jour-là et serre ses manipules pour percer au centre. Hannibal l'attend.",
    camps: [
      { nation: "rome", nom: "Légions des deux consuls", chef: "Varron et Paul-Émile", plan: { nom: "percer au centre", rythme: "assaut", cavalerie: "garde" }, defi: "Tu as le nombre. Garde de la place autour de tes hommes, et surveille tes ailes.",
        ...ouest, x: 460, y: 500, camp: [140, 480], zone: [180, 90, 680, 840], bataille: [
          { ligne: [1, 2, 3, 4].map((n) => ({ code: `h${n}`, modele: n === 1 || n === 4 ? "allies" : "hastati", niveau: 0, nom: n === 1 || n === 4 ? `${n === 1 ? "1re" : "2e"} ligne d'alliés` : `${n - 1}${n > 2 ? "e" : "re"} ligne de hastati`, rangs: 14, hommes: 5500, consignes: releve })) },
          { centre: 14, ligne: [1, 2, 3, 4].map((n) => ({ code: `p${n}`, modele: "principes", niveau: 0, nom: `${n}${n > 1 ? "e" : "re"} ligne de principes`, rangs: 14, hommes: 5500, devant: -52, consignes: prend })) },
          { ligne: [1, 2].map((n) => ({ code: `t${n}`, modele: "triarii", niveau: 2, nom: `${n}${n > 1 ? "e" : "re"} ligne de triarii`, rangs: 8, hommes: 5500, devant: -102, consignes: [["releve", "soutenir"], ["flanc", "face"]] })) },
          { ligne: [1, 2, 3].map((n) => ({ code: `v${n}`, modele: "velites", niveau: 0, nom: `${n}${n > 1 ? "e" : "re"} troupe de vélites`, rangs: 10, hommes: 5000, devant: 52, consignes: esquive })) },
          { code: "c1", modele: "equites", niveau: 0, nom: "Troupe des citoyens", rangs: 6, hommes: 2400, devant: -10, droite: 262 },
          { code: "c2", modele: "cavaliersallies", niveau: 0, nom: "Troupe des alliés", rangs: 8, hommes: 3600, devant: -10, droite: -262, general: true },
        ] },
      { nation: "carthage", nom: "Armée d'Hannibal", chef: "Hannibal", plan: { nom: "le centre cède, les ailes se ferment", rythme: "avancer", ceder: true, cavalerie: "flanc" }, defi: "Que ton centre recule sans rompre. Tes Africains et ta cavalerie feront le reste.",
        ...est, x: 1050, y: 500, camp: [1460, 480], zone: [840, 90, 1420, 840], bataille: [
          { ecart: 6, ligne: [
            { code: "g1", modele: "gaulois", niveau: 2, nom: "1re bande de Gaulois", rangs: 10, hommes: 4000, devant: 12, consignes: plie },
            { code: "i1", modele: "iberes", niveau: 3, nom: "1re ligne d'Ibères", rangs: 9, hommes: 3000, devant: 32, consignes: plie },
            { code: "g2", modele: "gaulois", niveau: 2, nom: "2e bande de Gaulois", rangs: 10, hommes: 4000, devant: 50, consignes: plie },
            { code: "g3", modele: "gaulois", niveau: 2, nom: "3e bande de Gaulois", rangs: 10, hommes: 4000, devant: 50, consignes: plie },
            { code: "i2", modele: "iberes", niveau: 3, nom: "2e ligne d'Ibères", rangs: 9, hommes: 3000, devant: 32, general: true, consignes: plie },
            { code: "g4", modele: "gaulois", niveau: 2, nom: "4e bande de Gaulois", rangs: 10, hommes: 4000, devant: 12, consignes: plie },
          ] },
          { code: "l1", modele: "libyens", niveau: 3, materiel: 2, nom: "1re ligne de Libyens", rangs: 14, hommes: 5000, devant: -45, droite: -178, consignes: [["approche", "charger"]] },
          { code: "l2", modele: "libyens", niveau: 3, materiel: 2, nom: "2e ligne de Libyens", rangs: 14, hommes: 5000, devant: -45, droite: 178, consignes: [["approche", "charger"]] },
          { code: "b1", modele: "baleares", niveau: 3, nom: "Troupe de Baléares", rangs: 4, hommes: 2000, devant: 100, droite: -90, consignes: esquive },
          { code: "j1", modele: "lanceurs", niveau: 2, nom: "Troupe de lanceurs", rangs: 8, hommes: 6000, devant: 100, droite: 50, consignes: esquive },
          { code: "c1", modele: "celtiberes", niveau: 3, nom: "1re troupe d'Hasdrubal", rangs: 6, hommes: 3000, devant: 0, droite: -262 },
          { code: "c2", modele: "celtiberes", niveau: 3, nom: "2e troupe d'Hasdrubal", rangs: 6, hommes: 3000, devant: -44, droite: -268 },
          { code: "n1", modele: "numides", niveau: 3, nom: "1re troupe de Numides", rangs: 5, hommes: 2000, devant: 0, droite: 268, consignes: esquive },
          { code: "n2", modele: "numides", niveau: 2, nom: "2e troupe de Numides", rangs: 5, hommes: 2000, devant: -40, droite: 276, consignes: esquive },
        ] },
    ],
    recit: "Le centre d'Hannibal, bombé vers l'avant, plie et recule. Les Romains s'y engouffrent, de plus en plus serrés. Les Africains pivotent contre les deux flancs. La cavalerie d'Hasdrubal balaie celle des citoyens, passe derrière toute la ligne, chasse celle des alliés et revient frapper dans le dos. Près de cinquante mille morts selon Tite-Live, soixante-dix mille selon Polybe.",
    lecon: "Trois idées qui ne marchent qu'ensemble : un centre qui cède sans rompre, des ailes solides, une cavalerie qui revient.",
    source: "Polybe, 3.107-117 ; Tite-Live, 22.43-52",
    doute: "On discute encore de quel côté du fleuve on s'est battu, et du nombre de morts. Polybe compte 80 000 fantassins romains, dont 10 000 laissés au camp : ils ne sont pas sur notre carte. Nous donnons aux Romains beaucoup de recrues, et à Hannibal des hommes qui se battent avec lui depuis deux ans.",
  },
};
/** Toutes les batailles réelles, dans l'ordre du temps. */
export const BATAILLES = Object.fromEntries(Object.entries({ ...DEBUT, ...SUITE, ...UCHRONIES }).sort((a, b) => a[1].an - b[1].an));
for (const [cle, b] of Object.entries(BATAILLES)) { b.cle = cle; b.moments = MOMENTS[cle] ?? []; }
