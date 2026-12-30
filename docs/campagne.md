# Les campagnes

Trois campagnes : Hannibal (218-216), César (52), Alexandre (334-331). Une seule armée, une route, des
choix. Les batailles sont celles du jeu, avec tes troupes, leurs morts et leur expérience.

## Une quinzaine

Un tour dure quinze jours. On y fait une chose : marcher, chercher du blé, se reposer, s'entraîner,
envoyer des éclaireurs. Acheter du blé, engager des hommes, distribuer des armes et réunir deux
troupes ne prend pas de temps.

| Ce qu'on possède | À quoi ça sert | Ce qui le change |
|---|---|---|
| Hommes | l'armée elle-même, troupe par troupe | batailles, montagne, hiver, faim, recrues |
| Vivres | comptés en quinzaines pour toute l'armée | la terre où l'on est, les saisons, le nombre d'hommes |
| Argent | recrues, blé, cadeaux | victoires, villes, choix |
| Courage | le courage de départ dans la prochaine bataille | repos, victoires, discours, faim |
| Renom | ouvre des portes et amène des alliés | victoires, façon de traiter les gens |

À zéro vivre, l'armée perd 6 % de ses hommes par quinzaine et beaucoup de courage. Sous un quart de
courage, on déserte. L'hiver, la terre donne moins de la moitié, et camper hors d'une ville use l'armée.

## Les récits

Un récit s'ouvre quand on arrive quelque part, en chemin, ou quand quelque chose s'est passé. Chaque
choix a un prix, et rien n'est « le bon choix » : souvent, ce qu'a fait le vrai général coûte cher.
Après le choix, « Ce qui s'est vraiment passé » dit ce que racontent les sources.

- Les dialogues sont inventés, sauf quand la note dit le contraire.
- Quand une campagne quitte l'histoire (l'assaut de Rome, la paix avec Darius), la note l'écrit : « Uchronie ».
- Io et Ia n'apparaissent qu'au début, au milieu et à la fin. Le reste appartient au général.

## Les batailles

- Ton armée est rangée toute seule, puis tu la déplaces. Une troupe de plus de 340 soldats dessinés se
  partage en corps (I, II, III) : ils se retrouvent le soir, avec un seul nom et une seule expérience.
- Un même soldat dessiné vaut plusieurs hommes : l'échelle est choisie pour que les deux armées tiennent.
- « Laisser faire tes officiers » joue vraiment la bataille, avec les mêmes règles, sans l'afficher. Ils
  essaient trois plans en imagination, puis s'y tiennent. Ils gagnent les batailles faciles.
- Le coup d'œil (le réseau de neurones de l'arc 15) donne une chance avant de choisir.
- Après une victoire, la moitié des hommes tombés sont des blessés, qui reviennent si l'on se repose.
  Après une défaite, un sur cinq.
- Une troupe anéantie perd son expérience et son matériel. Son nom attend de nouvelles recrues.

## Équilibre

Mesuré en jouant des centaines de parties au hasard, puis avec de vraies batailles confiées aux officiers
(`tests/campagne.test.js` en rejoue cent par campagne) :

- chaque récit peut arriver, et aucune partie ne reste bloquée ;
- quelqu'un qui choisit au hasard finit rarement bien : la plupart de ses parties s'arrêtent faute de temps ;
- Cannes confiée aux officiers est presque toujours perdue. Elle se gagne à la main, ou pas du tout.

## Ajouter une campagne

Un fichier de données dans `campagnes/`, une ligne dans `campagnes/index.js`, une carte peinte par
`outils/cartes/peindre.py`. Le moteur ne connaît aucun nom propre.
