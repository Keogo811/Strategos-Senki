// La première bataille : une plaine, neuf troupes, et tout ce qu'il faut pour comprendre les ordres.
// Rien d'historique ici. Ses troupes sont des recrues : on doit pouvoir se tromper et gagner quand même.
const E = 0, O = Math.PI;

export const ECOLE = {
  nom: "La première bataille", echelle: 1, carte: "plaine", grade: 3,
  camps: [
    { nation: "grec", nom: "Première armée", x: 560, y: 480, cap: E, fuite: [-1, 0], camp: [260, 480], zone: [380, 150, 700, 830], bataille: [
      { code: "h1", modele: "hoplites", nom: "Ligne de gauche", hommes: 480, devant: 0, droite: -78 },
      { code: "h2", modele: "hoplites", nom: "Ligne du centre", hommes: 480, devant: 0, droite: 0, general: true },
      { code: "h3", modele: "hoplites", nom: "Ligne de droite", hommes: 480, devant: 0, droite: 78 },
      { code: "p1", modele: "peltastes", nom: "Troupe de javelots", hommes: 200, devant: 45, droite: -30, consignes: [["approche", "replier"]] },
      { code: "c1", modele: "hippeis", nom: "Cavalerie", hommes: 200, devant: -5, droite: 245 },
    ] },
    { nation: "grec", nom: "Armée d'en face", x: 985, y: 480, cap: O, fuite: [1, 0], camp: [1330, 480], zone: [880, 150, 1200, 830], bataille: [
      { code: "h1", modele: "hoplites", nom: "1re ligne", hommes: 440, niveau: 0, devant: 0, droite: 66, general: true },
      { code: "h2", modele: "hoplites", nom: "2e ligne", hommes: 440, niveau: 0, devant: 0, droite: -6 },
      { code: "h3", modele: "hoplites", nom: "3e ligne", hommes: 440, niveau: 0, devant: 0, droite: -78 },
      { code: "s1", modele: "psiloi", nom: "Troupe de frondeurs", hommes: 160, niveau: 0, devant: 150, droite: -240 },
    ] },
  ],
};
