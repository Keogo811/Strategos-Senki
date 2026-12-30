// La suite des dialogues d'avant et d'après bataille (voir dialogues.js pour les règles).
// 0 et 1 : l'armée que commande celui qui parle. Aucune phrase ne dit si c'est un homme ou une femme.
// Ils rejouent des guerres finies depuis longtemps : parfois ils parlent comme s'ils y étaient,
// parfois ils se souviennent qu'ils sont loin, à l'est, et que tout le monde est mort.

export const SUITE_HISTOIRES = {
  // Io était l'un des Trois Cents. Ici, ils jouent la version d'Hérodote : celle où personne ne rentre.
  thermopyles: {
    avant: [
      ["ia", "Hérodote dit qu'il a appris leurs trois cents noms. Tous."],
      ["io", "J'étais à la gauche du roi. Il ne lui en manque qu'un, et il n'a pas demandé pourquoi."],
      ["ia", "Il t'a fait mourir avec les autres. C'est plus joli, dans un livre."],
      ["io", "C'est surtout plus court."],
      ["ia", "Alors jouons la sienne. Trois jours, un traître, et personne ne rentre."],
      ["io", "D'accord. Mais on la joue jusqu'au bout. On ne se souvient pas à moitié."],
    ],
    fin: [
      [["ia", "Le soir tombe, et ils sont encore debout."], ["io", "Dans son livre, à cette heure-ci, il n'y a plus que des noms."], ["ia", "Dans le sien. Tu saignes un peu moins, dans le nôtre."]],
      [["ia", "Voilà. C'est comme il l'a raconté."], ["io", "Presque. Il a oublié l'odeur."], ["ia", "Et le bruit des pierres, en haut. Personne ne les a entendues venir, celles-là."], ["io", "Moi, si."]],
    ],
  },
  // Et ici, ils jouent leur souvenir (Krieg Senki, arc 2, actes 7.5 à 10).
  deviation: {
    avant: [
      ["io", "Le sixième jour, on ne comptait plus. Le roi disait que c'était inutile."],
      ["ia", "Il souriait. C'était plus inquiétant que les éléphants."],
      ["io", "Il venait de comprendre que leur camp était vide. Je l'avais traversé la nuit, sans réveiller personne."],
      ["ia", "Pendant ce temps, je gardais la montagne. Avec des veuves et des cailloux."],
      ["io", "De bons cailloux."],
      ["ia", "On recommence ? Le mur, le silence, le cri."],
      ["io", "On recommence. Cette fois, je regarde où je mets le pied."],
    ],
    fin: [
      [["", "Au loin, leur camp brûle encore."], ["io", "Il voulait mourir le lendemain. Il trouvait que ce serait un beau jour."], ["ia", "Et tu as dit non à un roi."], ["io", "Je lui ai dit que rentrer boire son vin ferait plus mal à Xerxès."], ["ia", "Mes yeux avaient insisté, ce soir-là. C'est tout."]],
      [["ia", "Leur camp tient. Ce n'est pas comme ça que ça s'est passé."], ["io", "Alors on a mal joué."], ["ia", "Ou bien on a eu de la chance, la première fois."], ["io", "Ne le répète pas. J'ai une réputation."]],
    ],
  },
  sardes: {
    avant: [
      [1, "J'ai interrogé l'oracle. Si je t'attaque, je détruirai un grand empire."],
      [0, "Il a dit lequel ?"],
      [1, "Je n'ai pas pensé à demander."],
      [0, "Tu as les meilleures lances à cheval de toute l'Asie. Moi, j'ai des chameaux."],
      [1, "Des chameaux. Contre ma cavalerie."],
      [0, "Un cheval qui n'en a jamais senti ne s'approche pas. Respire bien."],
    ],
    fin: [
      [[0, "Un grand empire est tombé."], [1, "Le mien."], [0, "Tu vois, l'oracle avait raison. Ils ont toujours raison, après."]],
      [[1, "Sardes tient. J'enverrai encore de l'or à Delphes."], [0, "Sans Cyrus, pas de Darius. Sans Darius, pas de Xerxès."], ["io", "Pas de Thermopyles."], ["ia", "On serait restés à la maison, alors. Comme c'est étrange."]],
    ],
  },
  cheronee: {
    avant: [
      [0, "Athènes et Thèbes dans le même camp. Il aura fallu ma visite."],
      [1, "Tu prenais le nord ville par ville. Nous, on en parlait."],
      [0, "Vous en parliez très bien."],
      [1, "Au bout de ma ligne, il y a trois cents Thébains, deux par deux. Ils ne reculent pas."],
      [0, "Au bout de la mienne, il y a mon fils. Dix-huit ans. Il n'écoute personne."],
    ],
    fin: [
      [[0, "J'ai reculé d'un pas, puis d'un autre. Athènes a crié victoire."], [1, "Et on t'a suivi."], [0, "C'est tout ce que je demandais."], ["", "À l'autre aile, trois cents hommes sont couchés là où ils se tenaient."]],
      [[1, "Les cités ont gagné. Elles vont pouvoir recommencer à se battre entre elles."], [0, "Et le garçon de dix-huit ans ?"], [1, "Il est rentré avec son père. L'Asie attendra quelqu'un d'autre. Ou personne."]],
    ],
  },
  aix: {
    avant: [
      [1, "On a défilé six jours devant ton camp. On a demandé à tes soldats s'ils avaient un mot pour leurs femmes."],
      [0, "Je les ai laissés sur le rempart. Pour qu'ils vous regardent."],
      [1, "Ils avaient peur."],
      [0, "Le premier jour. Le sixième, ils s'ennuyaient."],
      [1, "Il n'y a pas d'eau sur ta colline."],
      [0, "Il y en a en bas, chez toi. Je leur ai dit le prix."],
    ],
    fin: [
      [[0, "On raconte que les gens d'ici ont bordé leurs vignes avec les os."], [1, "Et que la récolte a été très bonne, l'année d'après."], [0, "Plutarque note vraiment tout."]],
      [[1, "La route de l'Italie est ouverte, avec les chariots et les enfants."], [0, "Ils demandaient de la terre depuis dix ans. Le Sénat n'a jamais répondu."], [1, "Ils viennent chercher la réponse."]],
    ],
  },
  teutobourg: {
    avant: [
      [1, "Par ici. Je connais un raccourci."],
      [0, "Tu as servi chez nous. Tu portes l'anneau des chevaliers. Hier, tu as dîné à ma table."],
      [1, "C'était très bon."],
      [0, "Il pleut, le chemin a la largeur d'un chariot, et je ne vois plus la tête de ma colonne."],
      [1, "Moi, je la vois."],
      ["", "Quelque part dans les arbres, quelqu'un se met à chanter contre son bouclier."],
    ],
    fin: [
      [[0, "Trois légions rentrent au camp. Elles sentent la vase, mais elles rentrent."], [1, "Alors, dans cent ans, on parle latin jusqu'à l'Elbe."], [0, "Et personne ne connaît le nom d'Arminius."]],
      [[1, "Dix-sept, dix-huit, dix-neuf. Rome ne redonnera jamais ces trois numéros."], [0, "Auguste se cogne la tête contre une porte. Il réclame ses légions à un mort."], [1, "Il me les avait confiées avec tant de politesse."]],
    ],
  },
  granique: {
    avant: [
      [1, "Il est tard, l'eau est froide, et je tiens la berge. Attends demain."],
      [0, "Parménion a dit la même chose. Mot pour mot."],
      [1, "Il avait cinquante ans de guerre."],
      [0, "Et moi vingt et un ans en tout. À cet âge, on ne sait pas encore qu'on peut mourir."],
      [1, "Tu vas l'apprendre dans une rivière. C'est humide, comme leçon."],
    ],
    fin: [
      [[0, "Mes pieds sont encore mouillés. L'Asie commence ici."], [1, "Elle était très bien sans toi."]],
      [[1, "Un jeune roi flotte sur le ventre. Personne ne saura jamais son nom."], [0, "Alors pas d'Alexandrie. Pas de bibliothèque. Tu viens de brûler des livres qui n'existent pas."]],
    ],
  },
  // Les batailles des livres (batailles/uchronies.js). Ici, ce sont leurs souvenirs : ils parlent par leur nom.
  victoire: {
    avant: [
      ["ia", "Celle-là, je ne l'ai pas vue. Il fallait garder Sparte, et les Hilotes avaient compris que les maîtres étaient partis."],
      ["io", "Tu n'as raté que de la poussière. Et des Perses qui avaient sauté le petit-déjeuner."],
      ["ia", "Ça, c'est le roi qui l'a dit."],
      ["io", "Sur sa planche, avec sa blessure, en levant un sourcil."],
      ["ia", "Et les Athéniens riaient des Léontides."],
      ["io", "La veille, oui."],
    ],
    fin: [
      [["io", "Quand les cavaliers sont sortis du bois, je n'ai pas attendu l'ordre."], ["ia", "Tu n'attends jamais l'ordre."], ["io", "Elles couraient déjà."], ["", "Le soir, plus personne ne parle de fuseaux."]],
      [["ia", "Ils sont passés derrière la phalange."], ["io", "Se retourner, c'est casser la ligne. Ne pas se retourner, c'est saigner par le dos."], ["ia", "Et qu'as-tu choisi ?"], ["io", "Trop tard. J'ai choisi trop tard."]],
    ],
  },
  regille: {
    avant: [
      ["ia", "Cent talents, trois mois d'exercices, et trente villages qui se détestent."],
      ["io", "Ils tenaient presque en ligne."],
      ["ia", "« Presque. » On devrait le graver quelque part."],
      ["io", "En face, c'est Camille. Il a mis des trous dans ses lignes."],
      ["ia", "Exprès ?"],
      ["io", "Pour changer d'hommes au milieu du combat. Moi, j'ai mis des arbres et des collines pour l'en empêcher."],
      ["ia", "Et ceux d'Aricie, au bord. Ils ont déjà perdu six mille des leurs contre lui. Je dis ça comme ça."],
    ],
    fin: [
      [["io", "Il a cherché la faille toute la journée."], ["ia", "Il l'avait trouvée, la première fois."], ["io", "Cette fois, je me tenais devant."], ["ia", "Quelques siècles pour corriger une aile droite. Tu progresses."]],
      [["io", "Trois heures à poser la même question. Puis il a frappé une seule fois."], ["ia", "À droite."], ["io", "Ce soir-là, j'ai compris une chose. Ils ne gagnent pas parce qu'ils sont braves."], ["ia", "Ils gagnent parce qu'ils recommencent."]],
    ],
  },
  benevent: {
    avant: [
      ["io", "Deux mille Tarentins, une route de montagne, et deux heures de retard."],
      ["ia", "Il n'y a rien à jouer, alors. Quand tu arrives, c'est fini."],
      ["io", "Oui."],
      ["ia", "Sauf si on change la question. Pas « comment gagner ». « Comment durer. »"],
      ["io", "Vingt-deux mille contre quarante mille. Des bêtes malades. Un roi qui nous a déjà laissé tomber une fois."],
      ["ia", "Et tu veux quand même le sauver."],
      ["io", "Lui, non. Les autres."],
    ],
    fin: [
      [["", "Une armée est encore debout, et quelqu'un crie qu'il y a de la poussière sur la route du sud."], ["io", "Ils ont tenu."], ["ia", "Tu arrives à l'heure, pour une fois. Profite, ça ne dure pas."], ["io", "Je sais."]],
      [["io", "C'est comme ça que je l'ai trouvée, cette plaine. Sans un bruit."], ["ia", "Qu'est-ce que tu as dit ?"], ["io", "Que c'était sans espoir."], ["ia", "Pyrrhus est rentré chez lui avec huit mille hommes. Trois ans plus tard, Tarente ouvrait ses portes."]],
    ],
  },
  tunis: {
    avant: [
      ["ia", "Ils venaient de crucifier un général, et ils cherchaient le suivant. Et toi, tu passes la porte à ce moment-là."],
      ["io", "J'ai dit : je commande, vous payez."],
      ["ia", "Et ensuite ?"],
      ["io", "C'était tout le discours."],
      ["ia", "Sept langues, trente-sept éléphants, et la plaine la plus plate d'Afrique. Il te manquait un miracle."],
      ["io", "Les miracles n'existent pas. Il y a la préparation, et la chance."],
      ["ia", "Dans les autres livres, l'homme s'appelle Xanthippe."],
      ["io", "Je n'ai jamais corrigé."],
    ],
    fin: [
      [["io", "Les bêtes au milieu. Les chevaux derrière. Puis tout le monde en même temps."], ["ia", "Et Régulus dans le sable, avec sa belle armure dorée."], ["io", "La première fois que je bats Rome sans détour."], ["ia", "Savoure. Elle a déjà envoyé quelqu'un d'autre."]],
      [["ia", "Carthage cherche un marteau et des clous."], ["io", "Leur deuxième ligne est arrivée avant mes cavaliers."], ["ia", "Et les éléphants ?"], ["io", "Ils visaient les conducteurs. Ils apprennent toujours trop vite."]],
    ],
  },
  mercenaires: {
    avant: [
      ["ia", "Celle-là, on savait comment elle finirait."],
      ["io", "Oui."],
      ["ia", "Dix-huit mille hommes en colère, pas un cheval, et plus personne pour traduire les ordres."],
      ["io", "Et en face, Hamilcar. Il paie les siens."],
      ["ia", "Alors pourquoi avoir dit oui ?"],
      ["io", "Parce qu'ils avaient raison."],
      ["ia", "C'est la pire façon de choisir un camp."],
    ],
    fin: [
      [["ia", "Attends. On gagne ?"], ["io", "On gagne."], ["ia", "Hamilcar n'a plus d'armée. Donc pas d'Espagne, pas d'Alpes, pas de Cannes."], ["io", "Et Rome dort tranquille."], ["ia", "Je n'aime pas cette version. Elle est trop calme."]],
      [["", "Le soir, Hamilcar les fait entrer dans sa tente. Il n'y a pas de chaînes. Il y a un bateau."], ["io", "Il m'a dit : je ne les sers pas, je sers Carthage."], ["ia", "Et qu'il préparait déjà la prochaine. Contre Rome."], ["io", "Il avait un fils de six ans, quelque part."], ["ia", "Oui. On a fini par en entendre parler."]],
    ],
  },
  gaugameles: {
    avant: [
      [1, "J'ai fait aplanir la terre. J'ai fait enlever les pierres. J'ai tout prévu."],
      [0, "Tu as prévu une plaine. Moi, je regarde un seul homme."],
      [1, "Il est au milieu de cinquante mille autres."],
      [0, "Ils vont bouger. Ils bougent toujours, quand on les regarde de travers."],
      [1, "Tu as fait dormir tes soldats jusqu'à midi."],
      [0, "Les tiens sont restés debout toute la nuit. Compare leurs yeux."],
    ],
    fin: [
      [[0, "Il y avait un trou."], [1, "Pas plus large qu'une porte."], [0, "Il ne faut pas plus."]],
      [[1, "Ta gauche s'est effondrée avant que tu n'arrives jusqu'à moi."], [0, "Parménion m'a envoyé un messager."], [1, "Tu l'as reçu ?"], [0, "J'ai fait semblant que non."]],
    ],
  },
  // Ils y étaient, avec Pyrrhus (Krieg Senki, arc 3, acte 11).
  heraclee: {
    avant: [
      ["io", "J'avais l'aile droite, avec les hommes de Tarente."],
      ["ia", "Et moi, les sacs de grain. Pyrrhus trouvait ça très drôle."],
      ["io", "Tu comptais mieux que ses généraux."],
      ["ia", "Je comptais surtout ses morts. Il aimait moins."],
      [1, "Dis. Derrière ta ligne, c'est gris, et ça respire."],
      [0, "Une surprise. Ne regarde pas, tu vas la gâcher."],
      [1, "Mes chevaux ont déjà regardé."],
    ],
    fin: [
      [[0, "J'ai gagné."], [1, "Compte tes officiers."], [0, "Je n'ai pas envie."], [1, "Voilà. C'est ça, une victoire de Pyrrhus."], ["io", "Le soir, j'ai regardé leurs morts. Aucun ne fuyait. Ils n'ont pas peur."], ["ia", "Alors ils reviendront."]],
      [[1, "Des bœufs. De gros bœufs. On les a mangés."], [0, "Tu ne les as pas mangés."], [1, "Un peu."]],
    ],
  },
  zama: {
    avant: [
      [1, "Seize ans en Italie, et je perds tout dans mon jardin."],
      [0, "Tu m'as appris Cannes. Je te rends le livre."],
      [1, "Avec des notes dans la marge ?"],
      [0, "Une seule. « Attendre les cavaliers. »"],
      [1, "On dit qu'ils se sont parlé, la veille. Qu'est-ce qu'on dit à quelqu'un qu'on admire ?"],
      [0, "On lui dit non."],
    ],
    fin: [
      [[0, "Les chevaux sont revenus."], [1, "Je les ai entendus avant toi. J'ai reconnu le bruit. C'était le mien."]],
      [[1, "Carthage tient un hiver de plus."], [0, "Un hiver, oui. Tu sais ce que Rome fait des villes qui la font attendre."]],
    ],
  },
  cynoscephales: {
    avant: [
      [0, "Tu entends quelque chose ?"],
      [1, "Rien. Du brouillard, un chien."],
      [0, "Ce n'est pas un chien. C'est toi qui perds une avant-garde."],
      [1, "J'ai besoin d'un sol plat. Trouve-moi un sol plat."],
      [0, "Il y en a un très beau, à deux jours d'ici."],
    ],
    fin: [
      [[0, "Un tribun a tourné à gauche, sans demander. On ne sait même pas comment il s'appelait."], [1, "C'est injuste."], [0, "C'est la guerre. Les noms restent en haut."]],
      [[1, "Les piques sont descendues comme une marée. Tes manipules ont fait ce que fait le sable."], [0, "Polybe aurait dû réécrire son chapitre."]],
    ],
  },
  carrhes: {
    avant: [
      [1, "Regarde l'horizon. Combien en vois-tu ?"],
      [0, "Quelques dizaines. Des couvertures, de vieux manteaux."],
      [1, "Bien. Continue de regarder les manteaux."],
      [0, "Il fait chaud."],
      [1, "Tu l'as passé, ce désert. Plus au nord, mais c'est le même. Tu sais ce qu'il fait aux gens pressés."],
    ],
    fin: [
      [[0, "Ils n'avaient plus de flèches."], [1, "Ils avaient des chameaux."], [0, "J'ai eu les chameaux."]],
      [[1, "On raconte que des prisonniers de Carrhes ont marché très loin vers l'est."], [0, "Tu crois qu'on les a croisés ?"], [1, "On a croisé des tombes avec des lettres latines. Ça ne veut rien dire."]],
    ],
  },
  avaricum: {
    avant: [
      [1, "J'ai brûlé vingt villes ce matin. Celle-ci, je n'ai pas pu."],
      [0, "Trop belle ?"],
      [1, "Ils m'ont supplié à genoux. J'ai eu tort de les écouter."],
      [0, "Tu as eu un cœur. Ça coûte quarante mille personnes."],
      [1, "Pousse tes tours, et tais-toi."],
    ],
    fin: [
      [[0, "Il pleuvait. Personne ne regardait."], [1, "Huit cents sont sortis. Sur quarante mille."], [0, "César donne le chiffre lui-même. Il en est presque fier."]],
      [[1, "Le mur est debout. Ta terrasse fume."], [0, "Mes hommes ont faim."], [1, "Il y a du blé ici. Beaucoup. Tu le sens d'où tu es ?"]],
    ],
  },
  gergovie: {
    avant: [
      [0, "Un petit mur. Trois camps. On prend, on redescend."],
      [1, "On dit toujours ça. « On redescend. »"],
      [0, "Mes trompettes portent loin."],
      [1, "Il y a un vallon entre toi et eux. J'ai essayé, on n'entend rien."],
      [0, "Tu aurais pu ne pas me le dire."],
      [1, "J'aurais pu. C'est moins drôle."],
    ],
    fin: [
      [[0, "Ils ont pris les camps, et ils sont redescendus."], [1, "Tu réécris César."], [0, "Lui aussi."]],
      [[1, "Quarante-six centurions. Il les a comptés un par un, dans son livre."], [0, "C'est la seule page où il ne sait pas quoi faire de sa phrase."]],
    ],
  },
  alesia: {
    avant: [
      [1, "Tu assièges une ville, et on t'assiège. C'est ridicule."],
      [0, "C'est de la menuiserie."],
      [1, "J'ai toute la Gaule derrière toi. Et trente jours de pain devant."],
      [0, "J'ai deux murs, des trous, et des hommes qui savent se servir d'une pelle."],
      [1, "Il a renvoyé les vieux et les enfants de la ville. César ne les a pas laissés passer. Tu te souviens de cette page ?"],
      [0, "Il l'écrit en une ligne. J'ai lu cette ligne longtemps."],
    ],
    fin: [
      [[0, "Il sort à cheval, il fait le tour, il jette ses armes."], [1, "Il a trente ans. On lui en laissera six, dans un trou, pour un défilé."], [0, "Nous, on nous a laissé une route."]],
      [[1, "Le mur est ouvert des deux côtés. Rome n'écrira pas ce livre."], [0, "Qui l'écrira ?"], [1, "Personne. Les Gaulois n'écrivent pas. C'est bien le problème."]],
    ],
  },
  pharsale: {
    avant: [
      [0, "Ta cavalerie est toute d'un côté."],
      [1, "Elle est belle, n'est-ce pas ? Tous les fils de Rome."],
      [0, "Très beaux. C'est là que je vais frapper."],
      [1, "Où ?"],
      [0, "Au visage."],
      [1, "Moi, j'ai déjà distribué les postes pour l'an prochain. Ce serait impoli de perdre."],
    ],
    fin: [
      [[0, "« Ils l'ont voulu. » C'est tout ce qu'il a dit, en marchant entre les morts."], [1, "Dix-sept ans plus tard, Actium. Les mêmes noms, les mêmes morts. Et nous, sur la route."]],
      [[1, "Pas de César. Pas d'Auguste."], [0, "Personne pour nous chasser."], [1, "Quelqu'un d'autre nous aurait chassés. On a ce genre de visage."]],
    ],
  },
};
