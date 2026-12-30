# Strategos Senki

Un jeu de stratégie antique vu du haut, dans le navigateur. Deux généraux, Io et Ia,
donnent leurs ordres pendant le même tour, puis regardent la bataille sans pouvoir
intervenir. Ce sont des jumeaux, et la bataille se passe dans leur tête. Tu es l'un des deux ;
l'autre est joué par la machine, avec des règles écrites ou avec des réseaux de neurones entraînés.

Projet de [Keogo](https://github.com/Keogo811), développé avec Claude. Le partage du
travail est noté dans [AI_USAGE.md](AI_USAGE.md).

## Lancer le jeu

Il faut [Node](https://nodejs.org) 22 ou plus. Rien à installer d'autre.

    npm start

Puis ouvrir http://localhost:8080. Tests : `npm test`.

Options dans l'adresse : `?graine=7` dessine une variante du même terrain, et
`?duree=180` force la durée d'un tour, sinon fixée par le grade.

## Jouer

- **Campagnes** : Hannibal, César ou Alexandre. Une armée, une route, du pain, des choix, et des batailles.
- **Batailles historiques** : vingt-deux, de Sardes à Teutobourg, des deux côtés. Et les Thermopyles comme dans le livre.
- **Duel libre** : treize terrains, dix nations, quatorze généraux, le ciel, et le temps de bâtir.
- **L'école des jumeaux** : ce qu'Io et Ia ont appris, et de quoi les faire apprendre chez toi.

Une bataille se joue ainsi :

0. Choisir son camp, son grade et sa vue.
1. Déployer l'armée dans son cadre, puis « Commencer la bataille ».
2. Donner les ordres au clic droit, puis « Lancer le tour ». Ia planifie en même temps.
3. Regarder. On peut mettre en pause, ralentir, revenir en arrière et revoir le tour.

Le bouton « Commandes » montre les gestes en images. A et E tournent la carte, ZQSD ou les flèches la déplacent.
« Tes troupes » : on ne voit que ce que voient ses troupes, et Ia suit la même règle. « Réaliste » : on ne voit
qu'autour de son général ; le reste arrive par cavalier, avec du retard. En « Observateur », deux généraux
se battent et tu regardes ce qu'ils pensent.

## L'intelligence artificielle

Deux petits réseaux, entraînés sur les batailles du jeu : l'un dit qui va gagner, l'autre choisit un plan.
Ils tournent dans le navigateur, sans bibliothèque. Tout est expliqué dans [docs/cours-reseau.md](docs/cours-reseau.md),
et les résultats, bons ou mauvais, dans [docs/equilibrage.md](docs/equilibrage.md).

## Où on en est

- [x] Arc 1 : une carte continue, avec un relief qu'on lit d'un coup d'œil
- [x] Arc 2 : les unités, leurs chemins, leur orientation
- [x] Arc 3 : deux camps, un tour simultané, le film du combat
- [x] Arc 4 : choc, cohésion, fatigue, moral et fuite
- [x] Arc 5 : relief réel, gués, bois et visibilité
- [x] Arc 5.1 : menu d'accueil, poste de commandement, sons, signes, rotation, brouillard
- [x] Arc 5.2 : sons réels, cris de victoire
- [x] Arc 5.3 : grades, messagers, endurance, anecdotes sourcées
- [x] Arc 6 : les Grecs et les ordres conditionnels
- [x] Arc 7 : Rome et la relève des lignes
- [x] Arc 8 : la Perse, le tir et les munitions
- [x] Arc 8.1 : une figurine et un emblème par troupe, consignes en un clic, alertes au tambour
- [x] Arc 8.2 : seize cartes, sept batailles historiques, Carthage, un vrai menu et une bibliothèque
- [x] Arc 8.3 : l'histoire d'Io et Ia, leurs mains sur la carte, les musiques, 105 anecdotes
- [x] Arc 8.4 : l'expérience et le matériel des troupes
- [x] Arc 9 : les camps, et une vraie Ia avec des règles
- [x] Arc 10 : le journal et la leçon après la bataille
- [x] Arc 11 : batailles automatiques, équilibrage, tests de bon sens ([mesures](docs/equilibrage.md))
- [x] Arc 11.1 : le général où l'on veut, vrais effectifs des batailles historiques
- [x] Arc 11.2 : un homme dessiné pour un homme, nouveaux portraits, mains en relief, enseignes en forme de bouclier
- [x] Arc 11.3 : une première bataille guidée, les messagers visibles, un nouveau menu, le duel réglé troupe par troupe
- [x] Arc 11.4 : la poche et la poursuite. Encerclée, une armée est anéantie ; sinon, elle fuit par l'ouverture
- [x] Arc 11.5 : Io et Ia d'après le dessin de Keogo, leurs propres dialogues, une bataille qui se joue dans le menu
- [x] Arc 11.6 : vingt-cinq nouvelles troupes, trois ou quatre armées par nation, des éléphants et des chameaux
- [x] Arc 12 : cinq nations, huit généraux, onze batailles, les ouvrages et les sièges, le ciel, les moments d'histoire
- [x] Arc 13 : vingt paysages vus par les yeux d'un soldat
- [x] Arc 14 : des portraits retouchés qui clignent et respirent, huit visages de généraux
- [x] Arc 15 : deux réseaux de neurones, l'école des jumeaux, le mode observateur ([cours](docs/cours-reseau.md))
- [x] Arc 16 : trois campagnes ([règles](docs/campagne.md))
- [x] Arc 17 : le mode réaliste
- [x] Arc 18 : la neige, le sable, cinq cartes, un laurier par bataille gagnée
- [x] Arc 19 : les Thermopyles refaites (la montagne se franchit), et leur version uchronique d'après le livre de Keogo
- [x] Arc 19.1 : les huit généraux repeints à l'encre d'après des marbres antiques
- [x] Arc 19.2 : le menu pour bâtir se range et ne cache plus la carte
- [x] Arc 20 : les Germains, vingt-cinq troupes, dix armées, quatre batailles et six généraux de plus
- [ ] Mise en ligne

Le plan complet est dans [docs/contexte.md](docs/contexte.md).

## Les jumeaux

Io et Ia viennent de **Krieg Senki**, les livres de Keogo, à lire en ligne : https://kriegsenki.keogo.workers.dev

## Licences

Les portraits des généraux sont repeints d'après des photos de sculptures, sous plusieurs licences (domaine public,
CC BY, CC BY-SA) : voir [jeu/portraits/LISEZMOI.md](jeu/portraits/LISEZMOI.md).
Les sons et les musiques viennent du jeu libre 0 A.D., © Wildfire Games, sous licence
CC BY-SA 3.0 : voir [sons/LICENCE.md](sons/LICENCE.md) et [musiques/LICENCE.md](musiques/LICENCE.md). La police Cardo est sous licence OFL :
voir [polices/OFL-Cardo.txt](polices/OFL-Cardo.txt).
Les décors et les engins de siège sont calculés avec des modèles de 0 A.D., sous la même licence : voir
[jeu/decors/LICENCE.md](jeu/decors/LICENCE.md) et [jeu/engins/LISEZMOI.md](jeu/engins/LISEZMOI.md). Les cartes des campagnes viennent de
données du domaine public : voir [campagnes/cartes/LICENCE.md](campagnes/cartes/LICENCE.md).
Les mains des jumeaux sont calculées à partir d'un modèle sous licence MIT, © 2019 Amazon : voir
[jeu/mains/LISEZMOI.md](jeu/mains/LISEZMOI.md).
