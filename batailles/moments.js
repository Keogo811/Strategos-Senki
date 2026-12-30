// Les moments d'une bataille : ce qui n'est arrivé qu'une fois, et que les livres racontent encore.
// Chacun attend une situation (`quand`), dure quelques minutes et cite sa source. Voir moteur/moments.js.
// `camp` : 0 ou 1, l'ordre des camps dans la bataille. `siens` et `autres` : sur qui ça pèse.

export const MOMENTS = {
  marathon: [
    { camp: 0, quand: { distance: 235 }, titre: "Au pas de course", texte: "Personne n'a jamais vu des Grecs courir vers l'ennemi. Les Perses les croient fous. Les flèches tombent derrière eux.", source: "Hérodote, 6.112", siens: { qui: "pietons", dure: 200, souffle: 0.4, tirSubi: 0.55, peur: 0.75, elan: 1.2 } },
  ],
  thermopyles: [
    { camp: 0, quand: { apres: 900, engages: 1 }, titre: "Ils font semblant de fuir", texte: "Les Spartiates tournent le dos tous ensemble, les Perses courent en criant, et les Spartiates se retournent.", source: "Hérodote, 7.211", siens: { qui: ["s1"], moral: 0.2, dure: 300, peur: 0.6 }, autres: { rangs: -0.15 } },
    { camp: 1, quand: { apres: 1500 }, titre: "Le sentier d'Anopée", texte: "Un homme du pays, Éphialtès, montre le chemin de la montagne. À l'heure où l'on allume les lampes, les Immortels se mettent en route.", source: "Hérodote, 7.213-215", renforts: ["r1", "r2"], x: 230, y: 680 },
    { camp: 1, quand: { pres: ["r1", "f1", 150] }, titre: "Les feuilles mortes", texte: "Il n'y a pas de vent. Les feuilles de chêne craquent sous des milliers de pieds, et les Phocidiens courent prendre leurs armes.", source: "Hérodote, 7.218", autres: { qui: ["f1"], rangs: -0.2, moral: -0.08 } },
    { camp: 0, quand: { chezMoi: ["r1", [1360, 420, 1600, 700]], troupe: "s1" }, titre: "Le dernier jour", texte: "Léonidas renvoie ceux qui veulent partir. Les autres restent, et sortent dans la partie large pour en tuer le plus possible.", source: "Hérodote, 7.219-225", siens: { qui: ["s1", "t1"], moral: 0.5, dure: 3600, peur: 0.35 } },
  ],
  // Celle-ci n'est pas dans Hérodote : elle vient du livre de Keogo.
  deviation: [
    { camp: 1, quand: { apres: 0 }, titre: "Ils ont doublé la garde du sentier", texte: "Hier, les pierres les ont arrêtés. Aujourd'hui, les Immortels sont deux fois plus nombreux dans la montagne, et leur camp deux fois plus vide.", source: "Krieg Senki, arc 2, acte 10", renforts: ["r1", "r2"], x: 390, y: 745 },
    { camp: 0, quand: { charge: 2 }, titre: "Pour Sparte", texte: "Les Perses attendaient un mur. Il y a un silence, puis un seul cri, et tout ce qui tient encore debout sort du défilé en courant.", source: "Krieg Senki, arc 2, acte 10", siens: { qui: "pietons", dure: 600, souffle: 0.5, peur: 0.5, elan: 1.3, moral: 0.15 }, autres: { qui: ["m1", "m2", "a1"], rangs: -0.2, moral: -0.1 } },
    { camp: 0, quand: { pres: ["f1", "r1", 135] }, titre: "Les Frondeuses de Gorgô", texte: "De la terre de Sparte, durcie, piquée de silex. Les premiers rangs tombent en travers du chemin, et les suivants butent dessus.", source: "Krieg Senki, arc 2, actes 7.5 et 10", autres: { qui: ["r1", "r2"], rangs: -0.3, moral: -0.12 } },
    { camp: 0, quand: { pres: ["s1", "e1", 70] }, titre: "Pied sur la bête", texte: "Léonidas demande une lance, puis une autre. Une dans chaque œil. Puis il monte dessus.", source: "Krieg Senki, arc 2, acte 9", siens: { moral: 0.12, dure: 300, peur: 0.5 }, autres: { qui: ["e1"], rangs: -0.4, moral: -0.6 } },
    { camp: 1, quand: { camp: 0.45 }, titre: "Le camp brûle", texte: "Le grain, les outres, les chevaux lâchés dans les tentes. Ceux qui donnaient les ordres sont les premiers à courir.", source: "Krieg Senki, arc 2, acte 10", siens: { moral: -0.18, rangs: -0.15 } },
  ],
  platees: [
    { camp: 0, quand: { apres: 480, distance: 170 }, titre: "Les présages sont bons", texte: "Sous les flèches, les Spartiates attendaient, le bouclier posé à leurs pieds. Pausanias lève les yeux vers le temple d'Héra. Enfin.", source: "Hérodote, 9.61-62", siens: { qui: ["l1", "l2", "t1"], moral: 0.2, dure: 420, peur: 0.6, elan: 1.2, tirSubi: 0.75 } },
  ],
  delion: [
    { camp: 1, quand: { engages: 4, troupeEngagee: "t1" }, titre: "Une deuxième armée ?", texte: "Deux escadrons sortent de derrière la colline. L'aile athénienne qui gagnait croit voir arriver une autre armée.", source: "Thucydide, 4.96", autres: { qui: ["h4", "h5", "h6", "h7"], moral: -0.2, rangs: -0.1 } },
  ],
  mantinee: [
    { camp: 0, quand: { distance: 260 }, titre: "Les flûtes", texte: "Les autres courent et crient. Les Spartiates avancent lentement, au son des flûtes, pour arriver ensemble.", source: "Thucydide, 5.70", siens: { qui: ["s1", "s2", "s3", "s4", "s5"], rangs: 0.2, dure: 480, peur: 0.7, souffle: 0.6 } },
    { camp: 0, quand: { engages: 3 }, titre: "Deux officiers ont dit non", texte: "Agis ordonne de boucher le trou à gauche. Deux polémarques refusent de bouger. Ils seront jugés pour lâcheté.", source: "Thucydide, 5.71-72", siens: { qui: ["k1", "b1"], moral: -0.12, rangs: -0.15 } },
  ],
  leuctres: [
    { camp: 0, quand: { distance: 230, troupe: "b1" }, titre: "Pélopidas n'attend pas", texte: "Les Spartiates essaient de s'étirer pour déborder la colonne. Le Bataillon sacré part en courant avant qu'ils aient fini.", source: "Plutarque, Vie de Pélopidas, 23", siens: { qui: ["b1"], dure: 240, allure: 1.2, souffle: 0.5, elan: 1.35, peur: 0.7 }, autres: { qui: ["s1", "s2", "s3", "s4"], rangs: -0.14 } },
  ],
  granique: [
    { camp: 0, quand: { chef: "engage" }, titre: "Cleitos", texte: "Un cavalier perse lève son sabre au-dessus du casque fendu d'Alexandre. Cleitos le Noir lui coupe le bras.", source: "Arrien, 1.15 ; Plutarque, Alexandre, 16", siens: { qui: "cavaliers", moral: 0.18, dure: 300, peur: 0.6 } },
  ],
  gaugameles: [
    { camp: 0, quand: { apres: 240, distance: 330 }, titre: "Glisser vers la droite", texte: "Alexandre avance en biais. Darius étire sa ligne pour le suivre. Entre sa gauche et son centre, un trou s'ouvre.", source: "Arrien, 3.13-14", autres: { qui: ["b1", "b2"], rangs: -0.2 }, siens: { qui: ["c1", "c2"], dure: 600, souffle: 0.6, elan: 1.15 } },
    { camp: 0, quand: { chefs: 130 }, titre: "Darius tourne son char", texte: "Le roi des rois voit la poussière venir droit sur lui. D'après Arrien, il est le premier à faire demi-tour.", source: "Arrien, 3.14 ; les tablettes de Babylone racontent autrement : ses hommes l'auraient abandonné", autres: { moral: -0.24 }, siens: { moral: 0.15 } },
  ],
  heraclee: [
    { camp: 0, quand: { engages: 3, apres: 480 }, titre: "Les armes du roi", texte: "Mégaclès portait l'armure de Pyrrhus. On promène sa tête, l'armée croit le roi mort. Pyrrhus parcourt les lignes, tête nue, la main tendue.", source: "Plutarque, Vie de Pyrrhus, 16-17", siens: { moral: 0.14, dure: 300, peur: 0.75 } },
    { camp: 0, quand: { engages: 4, apres: 900, troupe: "e1" }, titre: "Des bœufs de Lucanie", texte: "C'est le nom que les Romains leur donneront. Leurs chevaux n'attendent pas de connaître le nom.", source: "Pline, 8.16 ; Plutarque, Vie de Pyrrhus, 17", siens: { qui: ["e1", "e2"], moral: 0.2, dure: 420, peur: 0.6 }, autres: { qui: "cavaliers", moral: -0.12, rangs: -0.2 } },
  ],
  trasimene: [
    { camp: 1, quand: { distance: 190 }, titre: "Ils ne les ont pas vus", texte: "Le brouillard monte du lac. Les cris viennent de partout à la fois. Pas le temps de mettre un casque.", source: "Tite-Live, 22.4-5", autres: { rangs: -0.3, moral: -0.08 } },
  ],
  cannes: [
    { camp: 1, quand: { engages: 3 }, titre: "Le Vulturne", texte: "Un vent du sud se lève derrière les Carthaginois. Toute la poussière de la plaine part dans les yeux des Romains.", source: "Tite-Live, 22.46", autres: { dure: 1500, tirFait: 0.6, peur: 1.12 } },
  ],
  zama: [
    { camp: 0, quand: { distance: 300, troupe: "v1" }, titre: "Les trompettes", texte: "Quatre-vingts éléphants chargent. D'un seul coup, toutes les trompettes romaines. Une partie des bêtes fait demi-tour.", source: "Polybe, 15.12", autres: { qui: "elephants", moral: -0.2, rangs: -0.35 } },
    { camp: 0, quand: { apres: 3000 }, titre: "Laelius et Massinissa reviennent", texte: "La cavalerie avait disparu derrière l'horizon. Elle revient, et elle revient par-derrière.", source: "Polybe, 15.14", renforts: ["k1", "k2"], x: 1480, y: 300 },
  ],
  cynoscephales: [
    { camp: 0, quand: { engages: 4, apres: 500 }, titre: "Un tribun dont on a perdu le nom", texte: "L'aile droite a déjà gagné. Un tribun regarde à gauche, prend vingt manipules, et les jette dans le dos de la phalange.", source: "Polybe, 18.26", siens: { qui: ["p3", "t2"], dure: 480, allure: 1.25, souffle: 0.5, elan: 1.25, moral: 0.15 } },
  ],
  carrhes: [
    { camp: 1, quand: { distance: 420 }, titre: "Les tambours et la soie", texte: "Des tambours d'airain, un bruit entre la bête et le tonnerre. Puis les couvertures tombent, et l'acier brille.", source: "Plutarque, Vie de Crassus, 23-24", autres: { moral: -0.12 } },
    { camp: 1, quand: { apres: 1500 }, titre: "Les chameaux", texte: "Crassus attendait que les flèches manquent. Un convoi de chameaux en apporte d'autres.", source: "Plutarque, Vie de Crassus, 25", siens: { qui: "tireurs", coups: true }, autres: { moral: -0.1 } },
  ],
  avaricum: [
    { camp: 1, quand: { apres: 2400 }, titre: "Le feu par-dessous", texte: "Les Bituriges connaissent les mines de fer. Ils creusent sous la terrasse romaine et y mettent le feu.", source: "César, Guerre des Gaules, 7.24", brule: ["belier", "tourmobile"], siens: { moral: 0.1 } },
    { camp: 0, quand: { apres: 4200 }, titre: "La pluie", texte: "Un orage. Sur le mur, les gardes s'abritent. César fait avancer ses légions sans un bruit.", source: "César, Guerre des Gaules, 7.27", siens: { qui: "pietons", moral: 0.15, dure: 1200, allure: 1.15, tirSubi: 0.5, elan: 1.2, peur: 0.7 }, autres: { rangs: -0.25 } },
  ],
  gergovie: [
    { camp: 1, quand: { engages: 4, apres: 700 }, titre: "Une épaule nue", texte: "Les cavaliers éduens arrivent en renfort, l'épaule droite découverte : c'est le signe des alliés. Personne ne le voit. On crie que c'est l'ennemi.", source: "César, Guerre des Gaules, 7.50", autres: { moral: -0.17, rangs: -0.1 } },
  ],
  alesia: [
    { camp: 1, quand: { apres: 900 }, titre: "L'armée de secours", texte: "Quarante peuples. La plaine à l'ouest se couvre d'hommes. Du haut d'Alésia, on pleure de joie.", source: "César, Guerre des Gaules, 7.75-79", renforts: ["x1", "x2", "x3", "x4", "x5", "x6", "xc"], siens: { moral: 0.12 }, x: 130, y: 500 },
    { camp: 0, quand: { apres: 3300, fuitesMax: 6 }, titre: "Le manteau rouge", texte: "On reconnaît de loin la couleur que César porte les jours de bataille. Il descend lui-même avec les dernières cohortes.", source: "César, Guerre des Gaules, 7.87-88", siens: { moral: 0.2, dure: 900, peur: 0.55, souffle: 0.6, elan: 1.15 } },
  ],
  pharsale: [
    { camp: 0, quand: { distance: 240 }, titre: "Crastinus", texte: "« Suivez-moi, vous qui étiez de ma compagnie. » Il part le premier avec cent vingt volontaires. Il ne reviendra pas.", source: "César, Guerre civile, 3.91", siens: { qui: ["x1"], moral: 0.12, dure: 300, elan: 1.25, peur: 0.7 } },
    { camp: 0, quand: { troupeContre: ["q1", "cavaliers"] }, titre: "Visez le visage", texte: "Les jeunes nobles de Pompée n'ont jamais vu une pique devant leurs yeux. Ils tournent la tête, puis le cheval.", source: "Plutarque, Vie de César, 45", autres: { qui: "cavaliers", moral: -0.75, rangs: -0.5 } },
  ],
  sardes: [
    { camp: 0, quand: { distance: 150, troupe: "h1" }, titre: "L'odeur", texte: "Les chevaux de Lydie s'arrêtent net, puis reculent. Ils n'ont jamais vu ça, et surtout, ils n'ont jamais senti ça.", source: "Hérodote, 1.80", autres: { qui: "cavaliers", rangs: -0.22, moral: -0.1 } },
    { camp: 1, quand: { apres: 900, engages: 2 }, titre: "À terre", texte: "Les Lydiens comprennent qu'ils n'ont plus de chevaux. Ils sautent, plantent leurs lances devant eux, et continuent à pied.", source: "Hérodote, 1.80", siens: { moral: 0.14, dure: 480, peur: 0.7 } },
  ],
  cheronee: [
    { camp: 0, quand: { engages: 2, apres: 420 }, titre: "Jusqu'en Macédoine !", texte: "Philippe recule d'un pas, puis d'un autre. En face, le général Stratoclès hurle de ne plus les lâcher. Les citoyens courent, et leur ligne n'est plus une ligne.", source: "Polyen, Ruses de guerre, 4.2.2", autres: { qui: ["a1", "a2"], rangs: -0.2, fatigue: 0.1 }, siens: { qui: ["y1", "p4"], dure: 420, souffle: 0.6, peur: 0.7 } },
    { camp: 0, quand: { apres: 780, troupe: "c1" }, titre: "Un garçon de dix-huit ans", texte: "Il veut que son père le voie. D'après Plutarque, il entre le premier dans le bataillon sacré.", source: "Diodore, 16.86 ; Plutarque, Vie d'Alexandre, 9", siens: { qui: ["c1", "t1"], moral: 0.18, dure: 480, elan: 1.25, souffle: 0.6, peur: 0.6 } },
    { camp: 1, quand: { troupeEngagee: "s1", apres: 1200 }, titre: "Aucun ne se retourne", texte: "Cent cinquante couples, dit-on. Ils ont juré. Le soir, Philippe s'arrêtera devant eux et pleurera.", source: "Plutarque, Vie de Pélopidas, 18", siens: { qui: ["s1"], moral: 0.4, dure: 1200, peur: 0.35 } },
  ],
  aix: [
    { camp: 1, quand: { distance: 420 }, titre: "Le bruit", texte: "Ils frappent tous ensemble sur leurs boucliers. Les Romains ont passé six jours à s'habituer à ce bruit, derrière leur palissade. C'était le but.", source: "Plutarque, Vie de Marius, 16 et 19", siens: { moral: 0.08, dure: 300, elan: 1.12 }, autres: { dure: 300, peur: 0.85 } },
    { camp: 0, quand: { engages: 3 }, titre: "D'en haut", texte: "« Attendez. Attendez. Maintenant. » Les javelots partent de la pente quand les autres n'ont plus de souffle.", source: "Plutarque, Vie de Marius, 20", autres: { qui: "pietons", fatigue: 0.12, rangs: -0.12 } },
    { camp: 0, quand: { apres: 1500, engages: 2 }, titre: "Marcellus sort des bois", texte: "Trois mille hommes ont passé la nuit dans un ravin, sans feu. Ils arrivent en courant, et en criant pour cent mille.", source: "Plutarque, Vie de Marius, 20-21 ; Frontin, 2.4.6", renforts: ["m1"], autres: { moral: -0.14 }, siens: { qui: ["m1"], dure: 600, elan: 1.2, souffle: 0.6 }, x: 1330, y: 300 },
  ],
  teutobourg: [
    { camp: 1, quand: { distance: 210 }, titre: "Leur guide", texte: "Hier encore, il chevauchait à côté de Varus. Les Romains reconnaissent la voix qui donne l'ordre, là-haut. Elle parle très bien latin.", source: "Dion Cassius, 56.19 ; Velleius Paterculus, 2.118", autres: { rangs: -0.08, moral: -0.05 }, siens: { qui: "pietons", dure: 300, elan: 1.1, souffle: 0.8 } },
    { camp: 1, quand: { apres: 900 }, titre: "La pluie redouble", texte: "Les boucliers boivent l'eau et pèsent double. Le sol colle aux clous des semelles. Les autres sont nus, et chez eux.", source: "Dion Cassius, 56.21", autres: { qui: "pietons", dure: 1800, souffle: 1.15, tirFait: 0.75, allure: 0.94 } },
    { camp: 1, quand: { apres: 1500 }, titre: "Numonius Vala s'en va", texte: "« Un homme d'ordinaire calme et honnête. » Il laisse l'infanterie et part avec les cavaliers vers le Rhin. Il n'arrivera pas.", source: "Velleius Paterculus, 2.119", autres: { qui: ["k1"], moral: -0.8, rangs: -0.5 } },
    { camp: 1, quand: { apres: 2100, fuitesEnnemies: 2 }, titre: "Ceux qui hésitaient", texte: "Des villages entiers attendaient de voir qui gagnerait. Maintenant, ils voient. Ils arrivent surtout pour le butin.", source: "Dion Cassius, 56.21", renforts: ["y1", "y2"], x: 780, y: 720 },
    { camp: 0, quand: { fuites: 4, troupe: "g1" }, titre: "Autour des aigles", texte: "Il ne reste que des morceaux de légions. Chacun se serre autour de son enseigne et n'attend plus d'ordre.", source: "Tacite, Annales, 1.61", siens: { moral: 0.16, dure: 900, peur: 0.6 } },
  ],

  // Les batailles des livres de Keogo.
  victoire: [
    { camp: 1, quand: { apres: 780, engages: 3 }, titre: "Forêt nord", texte: "« Cavalerie. » « Où ? » Un croissant de chevaux sort des arbres, là où personne n'a regardé. Si la phalange se retourne, elle casse. Si elle ne se retourne pas, elle saigne.", source: "Krieg Senki, arc 2, acte 12", renforts: ["c1", "c2"], x: 440, y: 100 },
    { camp: 0, quand: { pres: ["l1", "c1", 210], troupe: "l1" }, titre: "Les Léontides", texte: "Ce n'est pas une charge, c'est une marée. Les frondes d'abord, puis les javelots, puis les mains. Hier soir, on riait d'elles.", source: "Krieg Senki, arc 2, acte 12", siens: { qui: ["l1", "l2", "f1"], moral: 0.18, dure: 480, souffle: 0.6, elan: 1.2, peur: 0.6 }, autres: { qui: ["c1", "c2"], rangs: -0.12 } },
    { camp: 0, quand: { apres: 1500, troupeEngagee: "s1" }, titre: "Jusqu'à la mer Égée", texte: "Alkéos a une flèche dans son bouclier et plus de voix. Il crie quand même. Toute l'aile droite avance d'un pas, puis d'un autre.", source: "Krieg Senki, arc 2, acte 12", siens: { qui: ["s1", "s2", "s3"], moral: 0.12, dure: 420, souffle: 0.65, peur: 0.7 } },
  ],
  regille: [
    { camp: 1, quand: { engages: 3, apres: 1200 }, titre: "Il cherche", texte: "Une ligne avance, recule, et une autre est déjà à sa place. Ce n'est pas un assaut. C'est une question, posée dix fois.", source: "Krieg Senki, arc 3, acte 10", siens: { qui: ["h1", "h2", "h3"], dure: 600, souffle: 0.7 } },
    { camp: 1, quand: { apres: 2400, engages: 3 }, titre: "Il a trouvé", texte: "Les hommes d'Aricie reconnaissent ces enseignes. Six mille des leurs sont restés sous elles, il y a un mois. Camille le lit sur leurs boucliers, qui bougent.", source: "Krieg Senki, arc 3, acte 10", autres: { qui: ["a1", "l3"], moral: -0.2, rangs: -0.12 }, siens: { qui: ["a3", "a4", "p3"], dure: 480, elan: 1.15, peur: 0.75 } },
    { camp: 0, quand: { fuites: 3, apres: 1800, troupe: "r1" }, titre: "Les Tarentins ne bougent pas", texte: "Ils ne sont pas latins, ils ne sont pas payés pour mourir ici. Ils regardent Io, et ils restent.", source: "Krieg Senki, arc 3, actes 6 et 10", siens: { qui: ["r1", "p1", "t1"], moral: 0.14, dure: 600, peur: 0.6 } },
  ],
  benevent: [
    { camp: 1, quand: { pres: ["v1", "e1", 170] }, titre: "Des torches", texte: "Des hommes légers courent vers les bêtes avec du feu et des cris. Les éléphants sont malades. Ils se retournent vers ce qu'ils connaissent : leur propre camp.", source: "Krieg Senki, arc 3, acte 12 ; Plutarque, Vie de Pyrrhus, 25", autres: { qui: "elephants", moral: -0.35, rangs: -0.4 } },
    { camp: 0, quand: { engages: 3, chef: "là" }, titre: "Encore une fois", texte: "Pyrrhus passe devant ses phalanges. Il ne promet rien. Il montre la route du sud, vide, et il dit : « Encore une heure. »", source: "Krieg Senki, arc 3, acte 12, pour la route ; la phrase est de nous", siens: { qui: "pietons", moral: 0.1, dure: 600, peur: 0.75 } },
    { camp: 0, quand: { apres: 2400 }, titre: "La poussière, au sud", texte: "Deux mille boucliers de Tarente sur la route. Dans le livre, ils trouvent une plaine de morts. Ici, quelqu'un les a attendus.", source: "Krieg Senki, arc 3, acte 12, raconté autrement", renforts: ["t1"], siens: { moral: 0.16, dure: 600, peur: 0.7 }, x: 330, y: 880 },
  ],
  tunis: [
    { camp: 0, quand: { distance: 230, troupe: "e1" }, titre: "Trente-sept ombres", texte: "Le sable étouffe tout. On ne les entend pas venir, on les voit seulement grandir.", source: "Krieg Senki, arc 4, acte 4", autres: { qui: ["h1", "h2", "h3", "h4"], rangs: -0.12, moral: -0.06 } },
    { camp: 1, quand: { engages: 3, apres: 600 }, titre: "Régulus fait avancer les principes", texte: "Un cheval blanc, une armure dorée, une voix qui porte. « Visez les conducteurs. » Ses hommes apprennent vite. Ils apprennent toujours vite.", source: "Krieg Senki, arc 4, acte 4", siens: { qui: ["p1", "p2", "p3", "p4"], moral: 0.1, dure: 420, peur: 0.6 }, autres: { qui: "elephants", rangs: -0.15, moral: -0.12 } },
    { camp: 0, quand: { fuitesEnnemies: 2, apres: 900 }, titre: "« Ils paniqueront vers l'avant »", texte: "Les Numides sont derrière eux, les bêtes sont devant. Io lève la main. Sept langues comprennent le même geste.", source: "Krieg Senki, arc 4, acte 4", siens: { qui: "pietons", moral: 0.1, dure: 480, elan: 1.2, souffle: 0.6, peur: 0.7 }, autres: { rangs: -0.08 } },
  ],
  mercenaires: [
    { camp: 0, quand: { distance: 330 }, titre: "Sept langues, pas d'interprète", texte: "Ceux qui traduisaient les ordres sont restés avec ceux qui paient. Chaque peuple avance à son idée.", source: "Krieg Senki, arc 4, acte 7 ; Polybe, 1.67, sur les langues", siens: { rangs: -0.1 } },
    { camp: 0, quand: { troupeEngagee: "g2", engages: 3 }, titre: "Les Celtes percent", texte: "Ils ont tout perdu, même la paie. Pendant quelques minutes, rien ne peut arrêter des hommes comme ça.", source: "Krieg Senki, arc 4, acte 7", siens: { qui: ["g1", "g2", "g3"], moral: 0.18, dure: 360, elan: 1.25, souffle: 0.7, peur: 0.6 } },
    { camp: 1, quand: { apres: 1200, engages: 3 }, titre: "Il connaît chacun d'eux", texte: "En Sicile, Hamilcar les commandait. Il sait que les Ibères regardent les Celtes, et que les Celtes ne regardent jamais derrière.", source: "Krieg Senki, arc 4, acte 7 ; Polybe, 1.74-75", siens: { qui: ["n1", "n2", "l1"], moral: 0.1, dure: 480, souffle: 0.6, elan: 1.15 }, autres: { qui: ["i1", "i2"], moral: -0.08 } },
  ],
};
