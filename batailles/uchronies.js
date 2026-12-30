// Les batailles des livres de Keogo : celles qu'Io et Ia ont vécues dans Krieg Senki, et que l'histoire
// raconte autrement (ou pas du tout). Mêmes règles que dans suite.js, aucune faveur pour les jumeaux.
// Les effectifs sont ceux du livre quand il en donne ; ce que nous avons ajouté est dit dans `doute`.

const E = 0, O = Math.PI, S = Math.PI / 2;
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]], releve = [["courage", "relever"]], prend = [["releve", "soutenir"], ["courage", "relever"]], soutien = [["voisine", "soutenir"], ["flanc", "face"]];
const ouest = { fuite: [-1, 0], cap: E }, est = { fuite: [1, 0], cap: O };
const n = (i) => `${i}${i === 1 ? "re" : "e"}`;
const livre = (ou, acte) => ({ livre: "Krieg Senki", ou, lien: `https://kriegsenki.keogo.workers.dev/acte.html#${acte}` });

export const UCHRONIES = {
  victoire: {
    nom: "Victoire antique", echelle: 10, date: "été 479 av. J.-C.", an: -479, carte: "victoire", lieu: "Platées, dans une autre histoire",
    uchronie: livre("Arc 2, Sparte, acte 12", "a2-1-14"),
    accroche: "Léonidas est vivant. Il commande Platées depuis une planche, et il a amené les femmes de Sparte.",
    contexte: "Le roi a survécu aux Thermopyles, mais sa blessure le cloue sur une estrade. Alkéos tient l'aile droite et n'a qu'un ordre : pousser. Derrière lui, Io mène les Léontides, dont toute la Grèce s'est moquée hier soir. Au nord, il y a une forêt, et personne n'a regardé dedans.",
    camps: [
      { nation: "grec", nom: "Les Grecs de Léonidas", chef: "Léonidas", plan: { nom: "l'aile droite pousse, le reste tient", rythme: "assaut", axe: "droite", cavalerie: "garde" }, defi: "Pousse à droite avec les Spartiates. Mais garde les Léontides en réserve : quelque chose va sortir de la forêt, dans ton dos.",
        ...ouest, x: 600, y: 520, camp: [170, 540], zone: [80, 160, 760, 950], bataille: [
          { ligne: [
            { code: "a1", modele: "hoplites", niveau: 2, nom: "1re ligne d'Athéniens", hommes: 5000, devant: 28 },
            { code: "a2", modele: "hoplites", niveau: 2, nom: "2e ligne d'Athéniens", hommes: 5000, devant: 10 },
            { code: "m1", modele: "hoplites", nom: "Ligne de Mégare", hommes: 5000 },
            { code: "m2", modele: "hoplites", nom: "Ligne de Corinthe", hommes: 5000 },
            { code: "m3", modele: "hoplites", nom: "Ligne des petites cités", hommes: 5000 },
            { code: "t1", modele: "hoplites", niveau: 2, nom: "Ligne de Tégée", hommes: 5000, devant: 10 },
            { code: "s1", modele: "spartiates", niveau: 3, nom: "Ligne d'Alkéos", hommes: 5000, devant: 28, consignes: flanc },
            { code: "s2", modele: "spartiates", niveau: 3, nom: "2e ligne de Spartiates", hommes: 5000, devant: 40, consignes: flanc },
            { code: "s3", modele: "spartiates", niveau: 3, nom: "3e ligne de Spartiates", hommes: 4400, devant: 52, consignes: flanc },
          ] },
          { code: "g1", modele: "spartiates", niveau: 4, materiel: 3, nom: "Garde du roi, sur la butte", hommes: 600, rangs: 5, devant: -270, droite: 0, general: true, consignes: soutien },
          { code: "l1", modele: "peltastes", niveau: 3, nom: "1re troupe de Léontides", hommes: 2200, rangs: 6, devant: -130, droite: 215, consignes: soutien },
          { code: "l2", modele: "peltastes", niveau: 3, nom: "2e troupe de Léontides", hommes: 2200, rangs: 6, devant: -130, droite: 90, consignes: soutien },
          { code: "f1", modele: "rhodiens", niveau: 3, nom: "Troupe des Frondeuses", hommes: 1800, rangs: 4, devant: -120, droite: -40, consignes: esquive },
          { code: "k1", modele: "hippeis", nom: "Troupe de cavaliers d'Athènes et de Thèbes", hommes: 1200, rangs: 5, devant: -110, droite: -210 },
        ] },
      { nation: "perse", nom: "L'armée perse", chef: "Mardonios", plan: { nom: "fixer de face, puis sortir du bois", rythme: "assaut", cavalerie: "flanc" }, defi: "Fixe-les de face. Ta meilleure cavalerie attend dans la forêt du nord : elle sortira derrière leur ligne.",
        ...est, x: 1080, y: 520, camp: [1470, 520], zone: [890, 60, 1540, 960], bataille: [
          { ligne: [
            { code: "p1", modele: "sparabara", nom: "1re ligne de Perses", rangs: 20, hommes: 13000 },
            { code: "p2", modele: "sparabara", nom: "2e ligne de Perses", rangs: 20, hommes: 13000 },
            { code: "i1", modele: "immortels", niveau: 2, materiel: 2, nom: "Garde de Mardonios", rangs: 20, hommes: 9000, general: true, consignes: soutien },
            { code: "m1", modele: "takabara", nom: "1re ligne de Mèdes", rangs: 20, hommes: 12000 },
            { code: "m2", modele: "takabara", nom: "2e ligne de Mèdes", rangs: 20, hommes: 12000 },
            { code: "s1", modele: "saces", nom: "Ligne de Saces", rangs: 20, hommes: 9000 },
            { code: "b1", modele: "hoplites", niveau: 0, nom: "Ligne des Grecs du nord", rangs: 16, hommes: 8000, depart: { moral: 0.72 } },
          ] },
          { code: "i2", modele: "indiens", nom: "Troupe d'archers indiens", rangs: 14, hommes: 6000, devant: -110, droite: -60 },
          { code: "p3", modele: "takabara", nom: "Ligne de réserve", rangs: 20, hommes: 10000, devant: -110, droite: 130, consignes: soutien },
          { code: "c1", modele: "asabari", niveau: 2, nom: "1re troupe de la forêt", rangs: 6, hommes: 2600, devant: 0, droite: 0, place: [500, 95, S], attendu: true, consignes: esquive },
          { code: "c2", modele: "asabari", niveau: 2, nom: "2e troupe de la forêt", rangs: 6, hommes: 2600, devant: 0, droite: 0, place: [380, 95, S], attendu: true, consignes: esquive },
        ] },
    ],
    recit: "Les Perses avancent les premiers, le ventre vide. La ligne grecque plie, se redresse, recule et tient. À droite, Alkéos hurle d'avancer jusqu'à la mer Égée. Puis des cavaliers sortent de la forêt et lancent leurs javelots dans le dos de la phalange. Io n'attend pas d'ordre : les Léontides courent, les frondes d'abord. Quand le dernier cavalier s'enfuit, la ligne avance enfin, d'un seul bloc. Plus personne ne rit d'elles.",
    lecon: "La réserve qu'on a jugée inutile le matin décide de la journée. Garde toujours quelqu'un qui regarde derrière.",
    source: "Krieg Senki, de Keogo",
    doute: "D'après Hérodote, Léonidas est mort depuis un an, Pausanias commande, et aucune forêt ne cache de cavaliers. Le livre donne 15 000 Spartiates et 30 000 autres hoplites, contre « deux ou trois fois plus » de Perses : nous en mettons 97 000. Le nombre des Léontides est le nôtre.",
  },

  regille: {
    nom: "Le lac Régille", echelle: 4, date: "vers 386 av. J.-C.", an: -386, carte: "regille", lieu: "Latium, dans une autre histoire",
    uchronie: livre("Arc 3, Roma Latina, acte 10", "a3-10"),
    accroche: "Trente villes latines contre une Rome qui vient de changer d'armée. Les jumeaux sont du mauvais côté.",
    contexte: "Les Gaulois ont brûlé Rome. Les villes latines croient leur heure venue et paient cent talents aux Démons de Sparte. Trois mois d'exercices, puis une première défaite à Aricie. Il reste quinze mille hommes et un terrain bien choisi. En face, Camille a brisé sa phalange en petits blocs, avec des trous entre eux.",
    camps: [
      { nation: "rome", nom: "La Ligue latine", chef: "Io et Ia", plan: { nom: "tenir l'arc entre les bois", rythme: "attendre", cavalerie: "garde", defense: true }, defi: "Reste sur tes collines et tiens l'arc. Leurs lignes se relaient mal entre les arbres. Surveille ta droite : ceux d'Aricie ont déjà perdu une fois.",
        ...ouest, x: 470, y: 500, camp: [150, 500], zone: [60, 100, 700, 940], bataille: [
          { ecart: 14, ligne: [
            { code: "l1", modele: "allies", niveau: 1, nom: "Ligne de Lanuvium", hommes: 1900, rangs: 9, devant: 60, consignes: flanc },
            { code: "l2", modele: "allies", niveau: 2, nom: "Ligne de Tusculum", hommes: 2100, rangs: 9, devant: 16 },
            { code: "p1", modele: "allies", niveau: 3, materiel: 2, nom: "Ligne de Préneste", hommes: 2400, rangs: 10, consignes: soutien },
            { code: "t1", modele: "allies", niveau: 3, materiel: 2, nom: "Ligne de Tibur", hommes: 2400, rangs: 10, consignes: soutien },
            { code: "l3", modele: "allies", niveau: 1, nom: "Ligne de Lavinium", hommes: 1800, rangs: 9, devant: 16 },
            { code: "a1", modele: "allies", niveau: 1, nom: "Ligne d'Aricie", hommes: 1800, rangs: 9, devant: 60, depart: { moral: 0.66 }, consignes: flanc },
          ] },
          { code: "r1", modele: "hoplites", niveau: 4, materiel: 2, nom: "Troupe de Tarentins d'Io", hommes: 700, rangs: 7, devant: -120, droite: 40, general: true, consignes: soutien },
          { code: "v1", modele: "velites", niveau: 1, nom: "Troupe de tirailleurs latins", hommes: 1200, rangs: 4, devant: 95, droite: 0, consignes: esquive },
          { code: "k1", modele: "cavaliersallies", niveau: 1, nom: "Troupe de cavaliers de Tusculum", hommes: 700, rangs: 5, devant: -90, droite: -190 },
        ] },
      { nation: "rome", nom: "Les légions de Camille", chef: "Camille", plan: { nom: "sonder, puis frapper leur droite", rythme: "assaut", axe: "gauche", cavalerie: "flanc" }, defi: "Ne monte pas partout à la fois. Tâte leur ligne, relève tes hommes fatigués, puis frappe là où ils ont peur.",
        ...est, x: 1010, y: 500, camp: [1440, 500], zone: [840, 80, 1540, 940], bataille: [
          { ligne: [1, 2, 3].map((i) => ({ code: `h${i}`, modele: "hastati", niveau: 2, nom: `${n(i)} ligne de hastati`, hommes: 1200, consignes: releve })) },
          { ligne: [1, 2, 3].map((i) => ({ code: `p${i}`, modele: "principes", niveau: 3, nom: `${n(i)} ligne de principes`, hommes: 1200, devant: -62, general: i === 2, consignes: prend })) },
          { code: "t1", modele: "triarii", niveau: 4, nom: "Ligne de triarii", hommes: 1200, devant: -125, droite: 0, consignes: prend },
          { code: "a1", modele: "allies", niveau: 1, nom: "1re ligne d'alliés", hommes: 1900, rangs: 9, devant: 0, droite: -178, consignes: flanc },
          { code: "a2", modele: "allies", niveau: 1, nom: "2e ligne d'alliés", hommes: 1900, rangs: 9, devant: -70, droite: -190 },
          { code: "a3", modele: "allies", niveau: 1, nom: "3e ligne d'alliés", hommes: 1900, rangs: 9, devant: 0, droite: 178, consignes: flanc },
          { code: "a4", modele: "allies", niveau: 1, nom: "4e ligne d'alliés", hommes: 1500, rangs: 9, devant: -70, droite: 190 },
          { code: "v1", modele: "velites", niveau: 2, nom: "Troupe de vélites", hommes: 1000, devant: 55, droite: 0, consignes: esquive },
          { code: "k1", modele: "equites", niveau: 2, nom: "Troupe de cavaliers romains", hommes: 600, devant: -30, droite: 290 },
          { code: "k2", modele: "cavaliersallies", niveau: 1, nom: "Troupe de cavaliers alliés", hommes: 800, devant: -30, droite: -290 },
        ] },
    ],
    recit: "Pendant trois heures, Camille cherche. Une cohorte avance, une autre recule, et chaque fois la première ligne romaine est fraîche. Au centre, Préneste et Tibur ne bougent pas. Puis il a trouvé : à droite, les hommes d'Aricie ont encore leur première défaite dans les yeux. Il y met tout. L'aile s'effondre en quelques minutes et entraîne le reste. Huit mille morts, quatre mille prisonniers. Les jumeaux s'échappent avec une poignée de cavaliers.",
    lecon: "Une ligne se brise là où elle a déjà eu peur. Ne mets jamais tes vaincus d'hier au bord.",
    source: "Krieg Senki, de Keogo",
    doute: "L'histoire place cette bataille un siècle plus tôt (499 ou 496), avec le dictateur Postumius : c'est presque une légende (Tite-Live, 2.19-20). La réforme de l'armée qu'on prête à Camille est discutée. Les effectifs viennent du livre ; le détail par ville et la date sont les nôtres.",
  },

  benevent: {
    nom: "Deux heures trop tard", echelle: 8, date: "275 av. J.-C.", an: -275, carte: "benevent", lieu: "Bénévent, Samnium", jour: 4800, tenir: 0,
    uchronie: livre("Arc 3, Roma Latina, acte 12", "a3-12"),
    accroche: "Pyrrhus se bat à un contre deux. Io arrive avec deux mille hommes. Il faut seulement tenir jusque-là.",
    contexte: "Pyrrhus revient de Sicile avec une armée usée et des éléphants malades. Le consul Curius Dentatus l'attend dans une plaine choisie pour ses légions. Io marche depuis Tarente aussi vite que des hommes peuvent marcher. Dans le livre, quand la plaine apparaît, tout est fini depuis deux heures.",
    camps: [
      { nation: "epire", nom: "L'armée usée de Pyrrhus", chef: "Pyrrhus", plan: { nom: "tenir jusqu'aux Tarentins", rythme: "attendre", elephants: "tard", cavalerie: "garde", defense: true }, defi: "Tu ne peux pas les battre. Tiens jusqu'au soir : recule, relève tes phalanges, garde tes éléphants pour les trous. Les Tarentins d'Io sont en route.",
        ...ouest, x: 520, y: 500, camp: [170, 500], zone: [70, 110, 720, 900], bataille: [
          { ligne: [
            { code: "s1", modele: "samnites", niveau: 1, nom: "Ligne de Samnites", hommes: 3000, rangs: 9, depart: { moral: 0.78 }, consignes: flanc },
            { code: "p1", modele: "phalangites", niveau: 2, nom: "Ligne de Thesprotes", hommes: 3400, rangs: 16 },
            { code: "p2", modele: "phalangites", niveau: 3, nom: "Ligne de Molosses", hommes: 3400, rangs: 16 },
            { code: "p3", modele: "phalangites", niveau: 1, nom: "Ligne de recrues grecques", hommes: 3400, rangs: 16 },
            { code: "y1", modele: "hypaspistes", niveau: 3, nom: "Ligne d'hypaspistes", hommes: 2400, rangs: 9, consignes: flanc },
          ] },
          { code: "m1", modele: "molosses", niveau: 4, materiel: 3, nom: "Garde des Molosses", hommes: 2200, rangs: 10, devant: -90, droite: 0, general: true, consignes: soutien },
          { code: "e1", modele: "elephantsinde", niveau: 1, nom: "Troupe d'éléphants malades", hommes: 700, vrais: 15, devant: -90, droite: 150, depart: { moral: 0.75, fatigue: 0.2 } },
          { code: "a1", modele: "cretois", niveau: 1, nom: "Troupe d'archers et frondeurs", hommes: 1600, devant: 50, droite: 0, consignes: esquive },
          { code: "g1", modele: "agema", niveau: 3, materiel: 2, nom: "Garde à cheval du roi", hommes: 700, devant: -40, droite: 260, consignes: soutien },
          { code: "c1", modele: "thessaliens", niveau: 2, nom: "Troupe de cavaliers thessaliens", hommes: 900, devant: -40, droite: -260, consignes: flanc },
          { code: "t1", modele: "hoplites", niveau: 4, materiel: 2, nom: "Ligne des Tarentins d'Io", hommes: 2000, rangs: 8, devant: 0, droite: 0, place: [330, 905, -0.9], attendu: true, depart: { fatigue: 0.35 }, consignes: soutien },
        ] },
      { nation: "rome", nom: "Les légions de Curius Dentatus", chef: "Manius Curius Dentatus", plan: { nom: "les enfoncer avant le soir", rythme: "assaut", cavalerie: "flanc" }, defi: "Tu es deux fois plus nombreux, et tu sais maintenant faire peur aux éléphants. Mais finis avant le soir : ils attendent quelqu'un.",
        ...est, x: 1040, y: 500, camp: [1450, 480], zone: [880, 60, 1540, 940], bataille: [
          { ligne: [1, 2, 3, 4].map((i) => ({ code: `h${i}`, modele: "hastati", niveau: 2, nom: `${n(i)} ligne de hastati`, hommes: 2700, consignes: releve })) },
          { ligne: [1, 2, 3, 4].map((i) => ({ code: `p${i}`, modele: "principes", niveau: 2, nom: `${n(i)} ligne de principes`, hommes: 2700, devant: -65, general: i === 2, consignes: prend })) },
          { ligne: [1, 2].map((i) => ({ code: `t${i}`, modele: "triarii", niveau: 3, nom: `${n(i)} ligne de triarii`, hommes: 1600, devant: -130, consignes: prend })) },
          { code: "a1", modele: "allies", niveau: 2, nom: "1re ligne d'alliés", hommes: 4200, rangs: 10, devant: -10, droite: -240, consignes: flanc },
          { code: "a2", modele: "allies", niveau: 2, nom: "2e ligne d'alliés", hommes: 4200, rangs: 10, devant: -10, droite: 240, consignes: flanc },
          { code: "v1", modele: "velites", niveau: 2, nom: "1re troupe de vélites aux torches", hommes: 2100, devant: 50, droite: -100, consignes: esquive },
          { code: "v2", modele: "velites", niveau: 2, nom: "2e troupe de vélites aux torches", hommes: 2100, devant: 50, droite: 100, consignes: esquive },
          { code: "k1", modele: "equites", niveau: 2, nom: "Troupe de cavaliers romains", hommes: 1100, devant: -20, droite: 350 },
          { code: "k2", modele: "cavaliersallies", niveau: 1, nom: "Troupe de cavaliers alliés", hommes: 1500, devant: -20, droite: -350 },
        ] },
    ],
    recit: "Les phalanges repoussent les premières charges. Mais Rome a appris : des torches et des cris renvoient les éléphants malades dans les rangs de Pyrrhus. En trois heures, l'armée qui avait fait trembler l'Italie n'existe plus. Io arrive deux heures après, avec deux mille Tarentins à bout de souffle, devant une plaine silencieuse.",
    lecon: "Un renfort ne vaut que l'heure où il arrive. Demande-toi toujours combien de temps tu peux durer, pas seulement comment gagner.",
    source: "Krieg Senki, de Keogo ; pour l'histoire : Plutarque, Vie de Pyrrhus, 24-25 ; Denys d'Halicarnasse, 20.10-12",
    doute: "La bataille est vraie, la marche d'Io vient du livre, comme les effectifs : 22 000 contre 40 000. D'après Plutarque, Pyrrhus se perd la nuit dans les bois, et les gardes du camp romain repoussent ses éléphants (Pyrrhus, 24-25). Gagner en tenant jusqu'au soir, c'est notre idée.",
  },

  tunis: {
    nom: "Tunis", echelle: 6, date: "printemps 255 av. J.-C.", an: -255, carte: "tunis", lieu: "Afrique, dans une autre histoire", meteo: { cle: "chaleur" },
    uchronie: livre("Arc 4, Carthago, acte 4", "a4-4"),
    accroche: "« Je commande, vous payez. » Trente-sept éléphants, sept langues, une plaine de sable, et Régulus.",
    contexte: "Régulus a débarqué, il campe à un jour de Carthage. Le Sénat vient de crucifier un général et cherche le suivant. Io pose ses conditions : aucune politique. Six officiers de Sparte apprennent la marche au pas à vingt mille hommes qui ne se comprennent pas. Puis Io choisit le terrain : plat, nu, au sud de Tunis.",
    camps: [
      { nation: "carthage", nom: "Les mercenaires de Carthage", chef: "Io", plan: { nom: "les bêtes au centre, les chevaux dans leur dos", rythme: "avancer", cavalerie: "flanc" }, defi: "Lance les éléphants au centre, balaie leurs cavaliers aux ailes, reviens par-derrière. Puis toute la ligne d'un coup : ils paniqueront vers l'avant.",
        ...ouest, x: 500, y: 520, camp: [170, 520], zone: [70, 150, 720, 940], bataille: [
          { ligne: [
            { code: "i1", modele: "iberes", niveau: 2, nom: "Ligne d'Ibères", hommes: 4000, rangs: 10 },
            { code: "l1", modele: "libyens", niveau: 3, nom: "1re ligne de Libyens", hommes: 3800, rangs: 12, general: true, consignes: soutien },
            { code: "l2", modele: "libyens", niveau: 3, nom: "2e ligne de Libyens", hommes: 3800, rangs: 12, consignes: soutien },
            { code: "g1", modele: "gaulois", niveau: 2, nom: "Ligne de Celtes", hommes: 4200, rangs: 10 },
            { code: "t1", modele: "thraces", niveau: 2, nom: "Troupe de Thraces", hommes: 2700, rangs: 9, consignes: flanc },
          ] },
          { code: "e1", modele: "elephants", niveau: 2, nom: "1re troupe d'éléphants", hommes: 620, vrais: 19, devant: 85, droite: -75 },
          { code: "e2", modele: "elephants", niveau: 2, nom: "2e troupe d'éléphants", hommes: 620, vrais: 18, devant: 85, droite: 75 },
          { code: "f1", modele: "baleares", niveau: 2, nom: "Troupe de frondeurs", hommes: 1500, devant: 60, droite: 190, consignes: esquive },
          { code: "n1", modele: "numides", niveau: 3, nom: "1re troupe de Numides", hommes: 1500, rangs: 5, devant: 10, droite: -335 },
          { code: "n2", modele: "numides", niveau: 3, nom: "2e troupe de Numides", hommes: 1500, rangs: 5, devant: 10, droite: 335 },
        ] },
      { nation: "rome", nom: "Les légions de Régulus", chef: "Marcus Atilius Regulus", plan: { nom: "tout droit, sur trois lignes", rythme: "assaut", cavalerie: "garde" }, defi: "Ils ont les bêtes et les chevaux, tu as les meilleurs fantassins du monde. Casse leur ligne avant que leurs cavaliers reviennent.",
        ...est, x: 1050, y: 520, camp: [1450, 520], zone: [900, 130, 1540, 940], bataille: [
          { ligne: [1, 2, 3, 4].map((i) => ({ code: `h${i}`, modele: "hastati", niveau: 3, nom: `${n(i)} ligne de hastati`, hommes: 1250, consignes: releve })) },
          { ligne: [1, 2, 3, 4].map((i) => ({ code: `p${i}`, modele: "principes", niveau: 3, nom: `${n(i)} ligne de principes`, hommes: 1250, devant: -65, general: i === 2, consignes: prend })) },
          { ligne: [1, 2].map((i) => ({ code: `t${i}`, modele: "triarii", niveau: 4, nom: `${n(i)} ligne de triarii`, hommes: 900, devant: -130, consignes: prend })) },
          { code: "v1", modele: "velites", niveau: 2, nom: "1re troupe de vélites", hommes: 1350, devant: 50, droite: -85, consignes: esquive },
          { code: "v2", modele: "velites", niveau: 2, nom: "2e troupe de vélites", hommes: 1350, devant: 50, droite: 85, consignes: esquive },
          { code: "k1", modele: "equites", niveau: 2, nom: "Troupe de cavaliers de Régulus", hommes: 500, rangs: 4, devant: -20, droite: 240 },
        ] },
    ],
    recit: "Les éléphants entrent dans les hastati comme dans un champ. Régulus fait avancer ses principes, et ses hommes apprennent vite à tuer les bêtes. Trop tard : les Numides ont chassé ses cavaliers et reviennent par-derrière. Io fait avancer toute la ligne d'un coup. Dix mille morts, trois mille prisonniers, et un consul à genoux dans le sable, en armure dorée.",
    lecon: "Choisis d'abord le terrain, ensuite l'ordre des coups. Une surprise qui arrive après une autre surprise ne laisse plus le temps de penser.",
    source: "Krieg Senki, de Keogo ; pour l'histoire : Polybe, 1.32-34",
    doute: "La bataille est vraie. D'après Polybe (1.32-34), le vainqueur s'appelait Xanthippe, un mercenaire formé à Sparte. Il avait 12 000 fantassins, 4 000 cavaliers et près de cent éléphants. Dans le livre, c'est Io, avec vingt mille hommes, trois mille cavaliers et trente-sept bêtes.",
  },

  mercenaires: {
    nom: "La solde impayée", echelle: 6, date: "vers 240 av. J.-C.", an: -240, carte: "mercenaires", lieu: "Près de Tunis, dans une autre histoire", meteo: { cle: "chaleur" },
    uchronie: livre("Arc 4, Carthago, acte 7", "a4-7"),
    accroche: "Carthage n'a pas payé. Dix-huit mille hommes en colère, et en face, le père d'Hannibal.",
    contexte: "La guerre contre Rome est perdue et la solde n'arrive pas. Les mercenaires se soulèvent, et les jumeaux marchent avec eux en sachant comment ça finira. Pas de cavalerie, pas d'éléphants, plus d'interprètes pour porter les ordres. Hamilcar Barca a moins d'hommes, mais il a tout le reste.",
    camps: [
      { nation: "carthage", nom: "Les mercenaires sans solde", chef: "Io et Ia", plan: { nom: "tout droit, avant qu'ils ne tournent", rythme: "avancer", cavalerie: "garde" }, defi: "Tu n'as ni chevaux ni temps. Perce son centre avec les Celtes, garde les Libyens pour ses cavaliers, et n'espère pas de miracle.",
        ...ouest, x: 520, y: 500, camp: [170, 500], zone: [70, 90, 720, 910], bataille: [
          { ligne: [
            { code: "i1", modele: "iberes", niveau: 3, nom: "1re ligne d'Ibères", hommes: 2600, rangs: 9, consignes: flanc },
            { code: "g1", modele: "gaulois", niveau: 3, nom: "1re bande de Celtes", hommes: 2600, rangs: 10, devant: 18 },
            { code: "g2", modele: "gaulois", niveau: 3, nom: "2e bande de Celtes", hommes: 2600, rangs: 10, devant: 28 },
            { code: "g3", modele: "gaulois", niveau: 3, nom: "3e bande de Celtes", hommes: 2600, rangs: 10, devant: 18 },
            { code: "i2", modele: "iberes", niveau: 3, nom: "2e ligne d'Ibères", hommes: 2600, rangs: 9, consignes: flanc },
          ] },
          { code: "l1", modele: "libyens", niveau: 3, nom: "1re ligne de Libyens, en réserve", hommes: 2100, rangs: 9, devant: -110, droite: -150, consignes: flanc },
          { code: "l2", modele: "libyens", niveau: 3, nom: "2e ligne de Libyens, en réserve", hommes: 2100, rangs: 9, devant: -110, droite: 150, general: true, consignes: flanc },
          { code: "f1", modele: "baleares", niveau: 2, nom: "Troupe de Baléares", hommes: 800, devant: 75, droite: 0, consignes: esquive },
        ] },
      { nation: "carthage", nom: "L'armée d'Hamilcar Barca", chef: "Hamilcar Barca", plan: { nom: "fixer de face, les Numides autour", rythme: "avancer", elephants: "tard", cavalerie: "flanc" }, defi: "Ils sont plus nombreux et ils n'ont plus rien à perdre. Laisse-les courir, plie un peu, et referme tes cavaliers derrière eux.",
        ...est, x: 1060, y: 500, camp: [1450, 500], zone: [900, 80, 1540, 920], bataille: [
          { ligne: [
            { code: "c1", modele: "citoyens", niveau: 1, nom: "1re phalange de citoyens", hommes: 2300, rangs: 12, consignes: flanc },
            { code: "l1", modele: "libyens", niveau: 3, materiel: 2, nom: "Ligne des vétérans de Sicile", hommes: 2300, rangs: 12, general: true, consignes: soutien },
            { code: "c2", modele: "citoyens", niveau: 1, nom: "2e phalange de citoyens", hommes: 2300, rangs: 12, consignes: flanc },
          ] },
          { code: "b1", modele: "ligures", niveau: 2, nom: "Ligne de Ligures fidèles", hommes: 1400, rangs: 8, devant: -80, droite: 0, consignes: soutien },
          { code: "f1", modele: "baleares", niveau: 3, nom: "Troupe de frondeurs", hommes: 900, devant: 60, droite: 0, consignes: esquive },
          { code: "e1", modele: "elephants", niveau: 2, nom: "1re troupe d'éléphants", hommes: 360, vrais: 35, devant: -120, droite: -130 },
          { code: "e2", modele: "elephants", niveau: 2, nom: "2e troupe d'éléphants", hommes: 360, vrais: 35, devant: -120, droite: 130 },
          { code: "n1", modele: "numides", niveau: 3, nom: "1re troupe de Numides", hommes: 950, rangs: 5, devant: 0, droite: -270 },
          { code: "n2", modele: "numides", niveau: 3, nom: "2e troupe de Numides", hommes: 950, rangs: 5, devant: 0, droite: 270 },
        ] },
    ],
    recit: "Les Celtes percent, un moment. Personne ne sait dire aux autres de les suivre : il n'y a plus d'interprètes. Les Numides se referment, les éléphants avancent, et la colère ne suffit plus. Trois mille morts. Le soir, Hamilcar reçoit les jumeaux dans sa tente. Pas de chaînes, un bateau. « Je ne les sers pas. Je sers Carthage. » Il prépare déjà la prochaine guerre.",
    lecon: "Avoir raison ne donne pas de cavalerie. Une armée qui ne peut plus transmettre un ordre n'est qu'une foule courageuse.",
    source: "Krieg Senki, de Keogo ; pour l'histoire : Polybe, 1.65-88",
    doute: "Cette guerre est vraie, et Polybe la dit la plus cruelle de toutes (1.65-88). Ses chefs s'appelaient Mathos et Spendios. Hamilcar les bat d'abord en faisant semblant de reculer. Le livre y met Io et Ia, avec 18 000 rebelles contre 12 000 hommes. La répartition des troupes est la nôtre.",
  },
};
