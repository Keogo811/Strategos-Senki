// Les champs de bataille : des données seulement. Mètres, x vers l'est, y vers le sud.
// cours : la rivière, de l'amont vers l'aval.   gues : [x, y, rayon]
// bosses : [x, y, demi-largeur, demi-hauteur, montée]. Une montée négative creuse.
// cretes : une ligne de hauteurs. `raide` : le versant sud ou est est plus abrupt.
// lac : un contour fermé. bois, marais : [x, y, demi-largeur, demi-hauteur]
// brume : à quelle distance on voit encore. nord : de combien la carte est tournée.

/** La carte des premiers arcs. Toutes les valeurs absentes ailleurs viennent d'elle. */
export const VALLEE = {
  cle: "vallee", nom: "La vallée des deux gués", texte: "Une colline à l'ouest, une crête à l'est, une rivière au sud.",
  graine: 216, base: 30, ondulation: 11, versant: 20, climat: "vert",
  cours: [[-260, 520], [-90, 585], [60, 640], [250, 735], [455, 700], [640, 610], [830, 655], [985, 780], [1180, 800], [1370, 730], [1530, 770], [1690, 845], [1850, 880]],
  eaux: [27, 17], gues: [[330, 735, 24], [815, 640, 24]],
  bosses: [[385, 300, 290, 225, 34], [610, 930, 230, 165, 26], [1330, 985, 210, 130, 22]],
  cretes: [{ points: [[800, 150], [960, 215], [1120, 235], [1270, 330], [1430, 370]], montee: 38, largeur: 200, raide: true }],
  bois: [[170, 640, 130, 45], [770, 320, 70, 45], [1040, 915, 160, 60], [135, 130, 110, 80], [1450, 590, 95, 75]],
  lac: null, marais: [], brume: Infinity, nord: 0,
};

const vide = { cours: null, gues: [], bosses: [], cretes: [], bois: [], lac: null, marais: [], brume: Infinity, nord: 0, versant: 20, eaux: [27, 17] };

export const CARTES = {
  vallee: VALLEE,
  plaine: {
    ...vide, cle: "plaine", nom: "La plaine nue", texte: "Rien pour se cacher, rien pour s'appuyer. Seul le plan compte.",
    graine: 31, base: 40, ondulation: 6, climat: "sec", bois: [[120, 90, 90, 55], [1480, 910, 90, 60]],
  },
  fleuve: {
    ...vide, cle: "fleuve", nom: "Le fleuve", texte: "Une eau profonde sépare les armées. Trois gués : lequel est le vrai ?",
    graine: 88, base: 28, ondulation: 9, versant: 16, climat: "vert",
    cours: [[760, -260], [790, -120], [840, 20], [800, 180], [730, 330], [770, 480], [850, 620], [830, 770], [760, 900], [800, 1040], [830, 1180], [840, 1320]],
    eaux: [24, 18], gues: [[815, 130, 34], [765, 470, 40], [805, 830, 34]],
    bosses: [[430, 520, 210, 190, 20], [1180, 470, 210, 200, 20]], bois: [[640, 640, 70, 90], [960, 330, 70, 90], [250, 160, 120, 70], [1370, 850, 120, 70]],
  },
  defile: {
    ...vide, cle: "defile", nom: "Le défilé", texte: "Un passage entre deux montagnes. Qui l'occupe le premier peut y tenir longtemps.",
    graine: 480, base: 34, ondulation: 8, climat: "sec",
    cretes: [{ points: [[620, -60], [730, 120], [800, 235], [880, 130], [990, -60]], montee: 62, largeur: 185 }, { points: [[600, 1070], [720, 890], [800, 775], [890, 890], [1010, 1070]], montee: 62, largeur: 185 }],
    bosses: [[210, 240, 180, 150, 14], [1390, 770, 180, 150, 14]], bois: [[470, 200, 90, 70], [1130, 800, 90, 70]],
  },
  crete: {
    ...vide, cle: "crete", nom: "La crête", texte: "Une longue hauteur au milieu. La prendre coûte du souffle, la perdre coûte la bataille.",
    graine: 97, base: 30, ondulation: 7, climat: "vert",
    cretes: [{ points: [[790, 40], [760, 260], [810, 470], [830, 700], [790, 960]], montee: 36, largeur: 210 }],
    bosses: [[800, 520, 130, 110, -9]], bois: [[480, 860, 130, 70], [1130, 140, 130, 70], [560, 330, 60, 60], [1050, 690, 60, 60]],
  },
  marais: {
    ...vide, cle: "marais", nom: "Le marais", texte: "Trois langues de terre ferme dans la boue. La cavalerie s'y noie, les légers y règnent.",
    graine: 12, base: 24, ondulation: 5, climat: "vert",
    marais: [[790, 210, 190, 105], [840, 500, 150, 85], [760, 790, 200, 105], [470, 370, 90, 55], [1140, 640, 90, 55]],
    bosses: [[230, 500, 190, 260, 14], [1370, 500, 190, 260, 14]], bois: [[620, 90, 80, 45], [990, 920, 80, 45]],
  },
  rivage: {
    ...vide, cle: "rivage", nom: "Le rivage", texte: "La mer d'un côté, les collines de l'autre. Un flanc est gardé par les vagues.",
    graine: 73, base: 28, ondulation: 7, versant: 13, climat: "sec",
    lac: [[-400, 850], [40, 810], [330, 865], [640, 820], [930, 870], [1230, 815], [1560, 850], [2000, 830], [2000, 1500], [-400, 1500]], eaux: [12, 12],
    bosses: [[330, 90, 260, 150, 30], [860, 40, 250, 170, 36], [1330, 120, 240, 160, 28]], bois: [[610, 200, 90, 55], [1100, 250, 80, 50]],
  },
  foret: {
    ...vide, cle: "foret", nom: "La forêt brisée", texte: "Des clairières et des arbres. On ne voit l'ennemi qu'au dernier moment.",
    graine: 9, base: 34, ondulation: 13, climat: "vert",
    bosses: [[520, 260, 200, 150, 16], [1080, 740, 200, 150, 16]],
    bois: [[660, 170, 150, 95], [930, 340, 120, 105], [670, 520, 105, 95], [940, 660, 130, 95], [690, 850, 150, 85], [1130, 130, 120, 80], [470, 870, 120, 80], [330, 420, 70, 60], [1270, 580, 70, 60]],
  },
  collines: {
    ...vide, cle: "collines", nom: "Les sept collines", texte: "Des hauteurs partout, et entre elles des chemins qui se surveillent.",
    graine: 753, base: 27, ondulation: 8, climat: "sec",
    bosses: [[430, 200, 150, 125, 27], [410, 760, 155, 130, 27], [800, 90, 140, 115, 22], [800, 500, 170, 145, 33], [800, 915, 140, 115, 22], [1170, 240, 155, 130, 27], [1190, 800, 150, 125, 27]],
    bois: [[600, 360, 70, 50], [1000, 640, 70, 50], [180, 480, 60, 90], [1420, 520, 60, 90]],
  },

  // ---------- Les lieux réels, simplifiés. Ce qui est discuté est dit dans batailles/. ----------
  marathon: {
    ...vide, cle: "marathon", nom: "La baie de Marathon", texte: "Une plaine étroite entre la montagne et la mer, un grand marais au nord.",
    graine: 490, base: 22, ondulation: 4, versant: 8, climat: "sec", nord: 0.6,
    lac: [[1390, -500], [1370, -60], [1330, 160], [1360, 380], [1310, 600], [1290, 800], [1240, 1010], [1210, 1500], [2300, 1500], [2300, -500]], eaux: [10, 10],
    bosses: [[120, 180, 260, 220, 52], [90, 820, 270, 230, 56], [60, 500, 200, 200, 30]],
    marais: [[1130, 90, 170, 90]], bois: [[330, 330, 80, 60], [310, 730, 80, 60]],
  },
  platees: {
    ...vide, cle: "platees", nom: "La plaine de Platées", texte: "L'Asopos entre les armées, et les pentes du Cithéron derrière les Grecs.",
    graine: 479, base: 30, ondulation: 8, versant: 14, climat: "sec", nord: 1.2,
    cours: [[960, -260], [930, -110], [900, 40], [940, 200], [905, 370], [860, 520], [895, 680], [940, 830], [910, 990], [930, 1130], [940, 1260]],
    eaux: [23, 18], gues: [[925, 150, 60], [870, 480, 60], [915, 750, 60], [905, 930, 40]],
    bosses: [[-20, 230, 260, 240, 50], [-20, 760, 260, 250, 54], [500, 240, 150, 110, 16], [540, 640, 170, 120, 17], [430, 880, 130, 90, 13]], bois: [[250, 480, 80, 60], [1420, 180, 90, 60]],
  },
  delion: {
    ...vide, cle: "delion", nom: "Les collines de Délion", texte: "Une hauteur cache les Béotiens. Deux ravins ferment les côtés.",
    graine: 424, base: 32, ondulation: 7, climat: "vert", nord: -0.9,
    bosses: [[1130, 480, 270, 330, 27]],
    cretes: [{ points: [[420, 60], [640, 95], [860, 70], [1080, 100], [1300, 60]], montee: -17, largeur: 62 }, { points: [[400, 940], [620, 905], [850, 930], [1080, 900], [1300, 945]], montee: -17, largeur: 62 }],
    bois: [[520, 175, 60, 40], [1420, 300, 90, 90], [1430, 720, 80, 70]],
  },
  mantinee: {
    ...vide, cle: "mantinee", nom: "La plaine de Mantinée", texte: "Une plaine plate entre des montagnes, là où deux armées glissent l'une contre l'autre.",
    graine: 418, base: 38, ondulation: 4, climat: "sec", nord: 0.3,
    bosses: [[200, 20, 300, 130, 44], [1390, 990, 320, 140, 44], [1420, 40, 200, 120, 30], [180, 980, 200, 120, 30]], bois: [[1380, 480, 90, 130]],
  },
  leuctres: {
    ...vide, cle: "leuctres", nom: "Le vallon de Leuctres", texte: "Deux armées campent chacune sur sa hauteur, une plaine plate entre elles.",
    graine: 371, base: 30, ondulation: 4, climat: "sec", nord: 1.5,
    bosses: [[60, 500, 260, 460, 24], [1540, 500, 260, 460, 24]], bois: [[320, 60, 90, 50], [1290, 940, 90, 50]],
  },
  trasimene: {
    ...vide, cle: "trasimene", nom: "Le lac Trasimène", texte: "Une bande de terre entre les collines et le lac, dans la brume du matin.",
    graine: 217, base: 26, ondulation: 6, versant: 11, climat: "vert", brume: 210, nord: 0.2,
    lac: [[-500, 770], [60, 720], [380, 760], [700, 715], [1010, 765], [1300, 725], [1640, 770], [2200, 760], [2200, 1500], [-500, 1500]], eaux: [12, 12],
    cretes: [{ points: [[-60, 330], [250, 250], [560, 280], [860, 235], [1160, 270], [1500, 240], [1700, 330]], montee: 46, largeur: 215, raide: true }],
    bosses: [[1500, 520, 170, 150, 26]], bois: [[290, 330, 150, 60], [690, 330, 160, 60], [1080, 320, 150, 60]],
  },
  cannes: {
    ...vide, cle: "cannes", nom: "La plaine de Cannes", texte: "Une plaine brûlée par l'été, un fleuve sur le côté. Idéale pour la cavalerie, et Hannibal l'a choisie.",
    graine: 2160, base: 30, ondulation: 4, versant: 12, climat: "aride", nord: -1.571,
    cours: [[-260, 900], [-100, 880], [90, 915], [330, 880], [560, 905], [800, 870], [1040, 905], [1290, 875], [1520, 915], [1700, 890], [1850, 900]],
    eaux: [22, 17], gues: [[250, 890, 34], [1350, 885, 34]],
    bosses: [[800, -20, 420, 110, 16]], bois: [[80, 90, 90, 50]],
  },

  thermopyles: {
    ...vide, cle: "thermopyles", nom: "Les Portes chaudes", texte: "La montagne à gauche, la mer à droite, et entre les deux la largeur d'un chariot.",
    graine: 4800, base: 20, ondulation: 3, versant: 5, climat: "sec", nord: 0,
    lac: [[-500, 130], [40, 160], [300, 200], [560, 260], [760, 332], [890, 370], [1000, 372], [1150, 306], [1330, 208], [1560, 175], [2200, 160], [2200, -600], [-500, -600]], eaux: [9, 9],
    // Le mur au-dessus du passage, une haute vallée derrière lui, et le grand massif au sud.
    cretes: [
      { points: [[330, 960], [430, 830], [540, 730], [680, 650], [830, 612], [960, 596], [1100, 610], [1230, 660], [1330, 750], [1400, 880]], montee: 62, largeur: 165 },
      { points: [[-120, 1090], [260, 1020], [600, 955], [900, 925], [1200, 950], [1500, 990], [1720, 1050]], montee: 118, largeur: 225 },
    ],
    talus: 0.3, rocaille: 13, soleil: 0.5, exageration: 1.7, plume: 0.45,
    sentiers: [{ points: [[-30, 600], [90, 625], [230, 680], [390, 745], [540, 770], [700, 742], [860, 728], [1020, 738], [1170, 760], [1290, 770], [1390, 720], [1440, 630], [1452, 540], [1450, 450]], largeur: 16, raideur: 0.14 },
      // Une trace de chèvres : de la haute vallée au-dessus du mur, puis en bas, dans le passage.
      { points: [[1020, 737], [1052, 690], [1040, 640], [1062, 585], [1030, 535], [1068, 490], [1100, 440]], largeur: 10, raideur: 0.24 }],
    bosses: [[1150, 372, 62, 36, 7]], bois: [[330, 850, 190, 60], [640, 850, 110, 42], [1010, 815, 130, 38], [1500, 780, 80, 90], [1200, 850, 100, 40]],
  },
  granique: {
    ...vide, cle: "granique", nom: "Le Granique", texte: "Une rivière vive entre deux berges raides. En face, la terre remonte.",
    graine: 334, base: 28, ondulation: 5, versant: 13, climat: "sec",
    cours: [[830, -260], [800, -110], [780, 40], [815, 190], [790, 340], [760, 490], [790, 640], [820, 780], [785, 920], [800, 1060], [810, 1260]],
    eaux: [24, 18], gues: [[800, 110, 55], [806, 265, 55], [768, 440, 60], [782, 610, 60], [812, 760, 55], [790, 900, 50]],
    bosses: [[1240, 480, 260, 400, 17]], bois: [[220, 160, 110, 70], [1420, 860, 120, 60]],
  },
  gaugameles: {
    ...vide, cle: "gaugameles", nom: "La plaine de Gaugamèles", texte: "Rien. Darius a fait enlever jusqu'aux buissons.",
    graine: 331, base: 32, ondulation: 2.5, climat: "aride", bosses: [[60, 200, 260, 200, 16], [40, 820, 240, 190, 14]],
  },
  heraclee: {
    ...vide, cle: "heraclee", nom: "Les bords du Siris", texte: "Une plaine au bord d'un fleuve, entre Pandosie et Héraclée.",
    graine: 280, base: 28, ondulation: 5, versant: 12, climat: "sec", nord: -0.4,
    cours: [[-260, 60], [-90, 90], [120, 70], [360, 105], [600, 80], [850, 110], [1100, 82], [1350, 112], [1600, 80], [1850, 100]], eaux: [23, 18], gues: [[480, 92, 40], [975, 98, 40], [1230, 98, 34]],
    bosses: [[260, 900, 240, 140, 16], [1340, 900, 240, 140, 16]], bois: [[110, 280, 80, 60], [1490, 760, 90, 70]],
  },
  zama: {
    ...vide, cle: "zama", nom: "La plaine de Zama", texte: "Une plaine africaine, sèche et ouverte. L'eau est du côté de Scipion.",
    graine: 202, base: 34, ondulation: 4, climat: "aride", bosses: [[90, 500, 200, 260, 14], [1510, 500, 210, 280, 15], [820, 1010, 420, 90, 14]], bois: [[210, 140, 80, 50]],
  },
  cynoscephales: {
    ...vide, cle: "cynoscephales", nom: "Les Têtes de chien", texte: "Une crête cassée, des bosses et des ravins. Le pire endroit du monde pour une phalange.",
    graine: 197, base: 28, ondulation: 9, climat: "vert", brume: 300,
    cretes: [{ points: [[760, -40], [800, 180], [770, 380], [830, 560], [790, 760], [850, 1040]], montee: 38, largeur: 250 }],
    bosses: [[610, 250, 100, 85, 16], [640, 640, 110, 90, 18], [980, 170, 100, 80, 15], [1000, 800, 120, 95, 17], [560, 860, 100, 80, 14]], bois: [[420, 130, 80, 60], [1180, 620, 90, 70]],
  },
  carrhes: {
    ...vide, cle: "carrhes", nom: "Le désert de Carrhes", texte: "Ni arbre, ni colline, ni ruisseau. Un guide a juré que c'était le bon chemin.",
    graine: 53, base: 30, ondulation: 5, climat: "aride",
  },
  avaricum: {
    ...vide, cle: "avaricum", nom: "Avaricum", texte: "Une ville entourée d'eau et de marais. Un seul côté est à sec, et il est fermé par un mur.",
    graine: 5201, base: 26, ondulation: 4, versant: 8, climat: "vert",
    lac: [[930, -500], [900, 120], [990, 205], [1180, 190], [1420, 215], [1560, 330], [1575, 520], [1560, 690], [1400, 795], [1160, 810], [990, 795], [900, 880], [930, 1500], [2300, 1500], [2300, -500]], eaux: [10, 10],
    marais: [[790, 90, 150, 90], [790, 915, 150, 85]], bosses: [[1290, 500, 200, 190, 9]], bois: [[180, 130, 130, 80], [220, 880, 130, 70], [480, 110, 90, 55]],
  },
  gergovie: {
    ...vide, cle: "gergovie", nom: "Le plateau de Gergovie", texte: "Trois cents mètres au-dessus de la plaine. Un petit mur à mi-pente, la ville tout en haut.",
    graine: 5202, base: 26, ondulation: 6, climat: "vert",
    bosses: [[1290, 480, 500, 440, 68], [300, 180, 130, 100, 24], [1290, 480, 230, 210, -9]], bois: [[620, 130, 130, 75], [640, 880, 120, 70], [150, 820, 100, 80]],
  },
  alesia: {
    ...vide, cle: "alesia", nom: "La plaine sous Alésia", texte: "À l'est, la ville sur son mont. À l'ouest, une plaine de trois mille pas. Entre les deux, César a creusé.",
    graine: 5203, base: 28, ondulation: 4, versant: 8, climat: "vert",
    bosses: [[1500, 500, 330, 420, 58], [90, 60, 260, 150, 34], [120, 960, 260, 150, 30]], bois: [[60, 260, 70, 60], [1240, 60, 90, 45], [330, 930, 100, 45]],
  },
  pharsale: {
    ...vide, cle: "pharsale", nom: "La plaine de Pharsale", texte: "L'Énipée protège un côté. De l'autre, rien n'arrête des chevaux.",
    graine: 48, base: 30, ondulation: 4, versant: 11, climat: "sec",
    cours: [[-260, 130], [-90, 100], [130, 125], [370, 92], [610, 125], [860, 95], [1100, 128], [1350, 98], [1600, 122], [1850, 100]], eaux: [23, 18], gues: [[740, 110, 30]],
    bosses: [[1500, 940, 240, 130, 26], [120, 940, 230, 120, 20]], bois: [[1300, 210, 80, 45], [250, 215, 80, 45]],
  },
  oasis: {
    ...vide, cle: "oasis", nom: "L'oasis", texte: "De l'eau pour une seule armée, et du sable pour les deux.",
    graine: 211, base: 30, ondulation: 7, versant: 14, climat: "desert",
    lac: [[742, 432], [800, 412], [858, 432], [882, 500], [858, 568], [800, 588], [742, 568], [718, 500]], eaux: [10, 10],
    cretes: [{ points: [[330, -40], [380, 240], [330, 520]], montee: 13, largeur: 165 }, { points: [[1270, 1040], [1220, 760], [1270, 480]], montee: 13, largeur: 165 }],
    bois: [[665, 420, 60, 80], [935, 580, 60, 80], [800, 350, 110, 36], [800, 650, 110, 36]],
  },
  dunes: {
    ...vide, cle: "dunes", nom: "Les dunes", texte: "Entre deux vagues de sable, une troupe entière disparaît.",
    graine: 223, base: 26, ondulation: 5, climat: "desert",
    cretes: [{ points: [[520, 40], [580, 260], [520, 470]], montee: 16, largeur: 180 }, { points: [[1080, 960], [1020, 740], [1080, 530]], montee: 16, largeur: 180 }, { points: [[780, 560], [830, 760], [770, 1000]], montee: 14, largeur: 165 }, { points: [[820, 440], [770, 240], [830, 0]], montee: 14, largeur: 165 }],
  },
  col: {
    ...vide, cle: "col", nom: "Le col enneigé", texte: "La neige efface les chemins, pas les traces. On passe par le milieu, ou on monte.",
    graine: 227, base: 34, ondulation: 7, climat: "neige",
    bosses: [[800, 60, 420, 190, 52], [800, 940, 420, 190, 52], [420, 520, 110, 90, 12], [1180, 480, 110, 90, 12]],
    bois: [[560, 300, 100, 55], [1040, 700, 100, 55], [240, 180, 110, 70], [1360, 820, 110, 70]],
  },
  deuxgues: {
    ...vide, cle: "deuxgues", nom: "Les deux gués", texte: "Une rivière large et basse, une hauteur sur chaque rive. Celui qui traverse a les pieds froids.",
    graine: 229, base: 26, ondulation: 6, versant: 13, climat: "sec",
    cours: [[840, -260], [800, -100], [760, 60], [800, 220], [850, 360], [800, 500], [750, 640], [800, 780], [840, 940], [800, 1100], [760, 1260]], eaux: [22, 17], gues: [[770, 130, 46], [830, 870, 46], [800, 500, 30]],
    bosses: [[560, 330, 150, 120, 24], [1040, 670, 150, 120, 24]], bois: [[640, 760, 80, 60], [960, 240, 80, 60], [260, 700, 110, 70], [1340, 300, 110, 70]],
  },
  trebie: {
    ...vide, cle: "trebie", nom: "La Trébie", texte: "Un matin de décembre. La rivière monte à la poitrine, et il neige.",
    graine: 233, base: 26, ondulation: 5, versant: 9, climat: "neige",
    cours: [[1010, -260], [1040, -80], [1000, 100], [1050, 280], [1010, 460], [1060, 640], [1015, 820], [1050, 1000], [1010, 1260]], eaux: [20, 17], gues: [[1005, 120, 60], [1040, 300, 60], [1012, 470, 70], [1056, 640, 60], [1020, 830, 60]],
    bois: [[640, 880, 70, 40], [700, 130, 80, 45], [1350, 220, 120, 70], [250, 820, 110, 70]],
  },
  sardes: {
    ...vide, cle: "sardes", nom: "La plaine de Sardes", texte: "Une grande plaine nue devant la ville la plus riche du monde. L'Hermos au nord, et rien pour arrêter des chevaux.",
    graine: 547, base: 30, ondulation: 4, versant: 12, climat: "sec",
    cours: [[-260, 70], [-90, 100], [140, 74], [390, 108], [640, 80], [880, 112], [1120, 84], [1370, 110], [1620, 82], [1850, 100]], eaux: [23, 18], gues: [[560, 88, 36], [1190, 90, 36]],
    bosses: [[70, 860, 260, 230, 46], [110, 560, 130, 120, 18], [1500, 930, 260, 120, 22]], bois: [[330, 940, 100, 45], [1460, 230, 90, 55]],
  },
  cheronee: {
    ...vide, cle: "cheronee", nom: "La plaine de Chéronée", texte: "Les collines à droite, une rivière à gauche, deux kilomètres entre les deux. Personne ne peut passer à côté.",
    graine: 338, base: 32, ondulation: 5, versant: 12, climat: "sec", nord: 0.4,
    cours: [[-260, 90], [-80, 64], [130, 96], [380, 66], [620, 98], [860, 70], [1110, 100], [1360, 72], [1600, 100], [1850, 78]], eaux: [23, 18], gues: [[720, 84, 30]],
    bosses: [[520, 1010, 260, 150, 40], [980, 1000, 280, 170, 46], [1400, 960, 220, 170, 38], [1180, 770, 150, 95, 12]], bois: [[150, 900, 120, 70], [1480, 760, 90, 80], [760, 965, 90, 40]],
  },
  aix: {
    ...vide, cle: "aix", nom: "Les sources d'Aix", texte: "Un camp sur une hauteur, une plaine rouge en dessous, et derrière, des ravins couverts de bois.",
    graine: 102, base: 28, ondulation: 6, versant: 13, climat: "sec",
    cours: [[-260, 950], [-90, 925], [140, 955], [380, 925], [620, 950], [860, 920], [1100, 948], [1340, 918], [1580, 945], [1850, 925]], eaux: [22, 17], gues: [[540, 940, 34], [1010, 935, 34]],
    bosses: [[190, 480, 330, 380, 40], [1500, 170, 230, 200, 44], [1520, 520, 170, 150, 30], [1450, 820, 170, 120, 22]], bois: [[1400, 300, 130, 110], [1430, 560, 110, 90], [1330, 90, 130, 60], [90, 110, 90, 60]],
  },
  teutobourg: {
    ...vide, cle: "teutobourg", nom: "Le passage de Kalkriese", texte: "Au sud, une colline couverte d'arbres. Au nord, un marais sans fond. Entre les deux, une bande de sable.",
    graine: 9009, base: 24, ondulation: 5, versant: 9, climat: "vert", brume: 300, nord: 0.1,
    marais: [[130, 150, 260, 130], [480, 120, 270, 145], [850, 150, 270, 125], [1210, 110, 270, 150], [1530, 160, 210, 125]],
    cretes: [{ points: [[-80, 930], [220, 860], [520, 885], [800, 850], [1090, 880], [1390, 850], [1700, 910]], montee: 50, largeur: 250 }],
    bois: [[150, 720, 170, 85], [440, 740, 150, 90], [720, 725, 150, 85], [1000, 740, 150, 90], [1290, 725, 160, 85], [1520, 760, 110, 100], [300, 890, 190, 80], [680, 900, 200, 75], [1060, 900, 200, 75], [1420, 910, 170, 70]],
  },
  // Les batailles des livres. Le relief suit ce qu'ils décrivent, pas une carte réelle.
  victoire: {
    ...vide, cle: "victoire", nom: "Platées, l'autre été", texte: "Une plaine poudreuse, une butte pour le roi, et au nord une forêt trop calme.",
    graine: 4790, base: 30, ondulation: 5, climat: "sec",
    bosses: [[325, 520, 140, 130, 24], [1500, 200, 220, 170, 22], [1520, 860, 200, 150, 18]],
    bois: [[270, 60, 190, 85], [500, 50, 190, 90], [730, 40, 150, 65], [1330, 940, 130, 60], [120, 880, 110, 80]],
  },
  regille: {
    ...vide, cle: "regille", nom: "Le lac Régille", texte: "Un petit lac rond, des collines couvertes de chênes, et des couloirs d'herbe entre les bois.",
    graine: 386, base: 34, ondulation: 7, versant: 13, climat: "vert", nord: 0.5, brume: 520,
    lac: [[790, -70], [850, 40], [950, 98], [1070, 112], [1180, 84], [1255, 10], [1280, -90], [1230, -220], [830, -220]], eaux: [10, 10],
    bosses: [[400, 300, 200, 170, 26], [360, 520, 200, 190, 32], [410, 750, 200, 170, 26], [1430, 500, 190, 210, 17], [1130, 930, 230, 110, 18]],
    bois: [[600, 170, 90, 62], [640, 858, 95, 62], [235, 290, 110, 80], [230, 740, 110, 80], [790, 385, 46, 38], [790, 640, 46, 38], [1290, 930, 130, 60], [1480, 170, 100, 70]],
  },
  benevent: {
    ...vide, cle: "benevent", nom: "La plaine de Bénévent", texte: "Une plaine ouverte entre des collines boisées. Au sud, la route de Tarente.",
    graine: 275, base: 32, ondulation: 5, versant: 12, climat: "sec", nord: -0.3,
    cours: [[-260, 60], [-90, 34], [130, 66], [370, 38], [620, 70], [870, 42], [1120, 72], [1370, 44], [1610, 74], [1850, 50]], eaux: [22, 17], gues: [[760, 58, 32]],
    bosses: [[110, 470, 170, 230, 24], [1500, 470, 200, 250, 28], [640, 1010, 260, 110, 26], [1260, 1000, 240, 110, 24]],
    bois: [[690, 985, 180, 48], [1290, 975, 170, 50], [90, 200, 100, 70], [1520, 190, 90, 60]],
    sentiers: [{ points: [[250, 1040], [290, 960], [345, 890], [430, 810], [500, 720]], largeur: 14, raideur: 0.14 }],
  },
  tunis: {
    ...vide, cle: "tunis", nom: "La plaine de Tunis", texte: "Du sable plat jusqu'à la lagune. Pas une butte, pas un arbre où se cacher : c'est Io qui l'a choisie.",
    graine: 255, base: 20, ondulation: 2.5, versant: 6, climat: "desert", nord: 0.2,
    lac: [[-500, 95], [60, 70], [330, 100], [620, 66], [910, 92], [1190, 60], [1480, 88], [2200, 70], [2200, -600], [-500, -600]], eaux: [8, 8],
    bosses: [[60, 940, 230, 120, 12], [1540, 930, 220, 130, 13]], bois: [[210, 905, 80, 40]],
  },
  mercenaires: {
    ...vide, cle: "mercenaires", nom: "Les champs de Tunes", texte: "Des champs brûlés, une rivière presque à sec, et assez de place pour que des chevaux tournent.",
    graine: 241, base: 26, ondulation: 4, versant: 10, climat: "aride", nord: 0.8,
    cours: [[-260, 940], [-80, 966], [150, 936], [390, 968], [640, 938], [880, 970], [1120, 940], [1360, 968], [1600, 938], [1850, 962]], eaux: [21, 17], gues: [[520, 952, 60], [1010, 955, 60]],
    bosses: [[90, 150, 250, 150, 20], [1480, 110, 260, 140, 22]], bois: [[330, 90, 80, 45], [1240, 60, 90, 40]],
  },
};
for (const c of Object.values(CARTES)) for (const [k, v] of Object.entries(vide)) c[k] ??= v;

/** Cartes proposées pour un duel libre, et cartes des vraies batailles. */
export const LIBRES = ["vallee", "plaine", "fleuve", "defile", "crete", "marais", "rivage", "foret", "collines", "col", "oasis", "dunes", "deuxgues"];

/** Une carte tirée au sort. Les deux moitiés se répondent : personne n'est avantagé. */
export function carteAuHasard(graine) {
  let e = graine >>> 0;
  const h = (min = 0, max = 1) => { e = (Math.imul(e ^ (e >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return min + (max - min) * (((e ^ (e >>> 13)) >>> 0) / 4294967296); };
  h(); h();
  // Demi-tour autour du centre : ce qui aide l'ouest aide l'est au même endroit.
  const double = (l) => l.flatMap(([x, y, ...reste]) => [[x, y, ...reste], [1600 - x, 1000 - y, ...reste]]);
  const eau = h(), ligne = eau < 0.45;
  const milieu = h(-70, 70), onde = h(40, 110);
  const cours = !ligne ? null : Array.from({ length: 11 }, (_, i) => [800 + (i - 5) * milieu * 0.12 + onde * Math.sin((i - 5) * 0.9), -260 + i * 152]);
  return {
    ...vide, cle: "hasard", nom: `Terre inconnue ${graine % 1000}`, texte: "Personne ne s'est encore battu ici.", graine: graine % 100000,
    base: h(26, 38), ondulation: h(5, 13), climat: ["vert", "sec", "aride"][Math.floor(h(0, 3))], cours, eaux: [23, 18],
    gues: cours ? [2, 3.5, 5, 6.5, 8].filter((_, i) => i % 2 === 0 || h() < 0.5).map((i) => { const a = cours[Math.floor(i)], b = cours[Math.ceil(i)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 42]; }) : [],
    bosses: double(Array.from({ length: 1 + Math.floor(h(0, 3)) }, () => [h(230, 740), h(80, 920), h(120, 240), h(110, 210), h(12, 32)])),
    bois: double(Array.from({ length: 1 + Math.floor(h(0, 3)) }, () => [h(120, 760), h(70, 930), h(60, 140), h(45, 95)])),
    marais: h() < 0.3 && !cours ? double([[h(560, 760), h(150, 850), h(80, 150), h(60, 110)]]) : [],
    cretes: h() < 0.3 && !cours ? [{ points: [[760, 60], [820, 280], [800, 500], [780, 720], [840, 940]], montee: h(18, 32), largeur: h(150, 210) }] : [],
  };
}
