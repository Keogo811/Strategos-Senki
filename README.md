# Strategos Senki

Un jeu de stratégie antique vu du haut, dans le navigateur. Deux généraux, Io et Ia,
donnent leurs ordres pendant le même tour, puis regardent la bataille sans pouvoir
intervenir. Ce sont des jumeaux, et la bataille se passe dans leur tête. Tu es l'un des deux ;
l'autre est joué par la machine.

Projet de [Keogo](https://github.com/Keogo811), développé avec Claude. Le partage du
travail est noté dans [AI_USAGE.md](AI_USAGE.md).

## Lancer le jeu

Il faut [Node](https://nodejs.org) 22 ou plus. Rien à installer d'autre.

    npm start

Puis ouvrir http://localhost:8080. Tests : `npm test`.

Options dans l'adresse : `?graine=7` dessine une variante du même terrain, et
`?duree=180` force la durée d'un tour, sinon fixée par le grade.

## Jouer

0. Choisir une bataille historique, ou un duel libre : Grecs, Rome, Perse ou Carthage, et son grade.
1. Déployer l'armée dans son cadre, puis « Commencer la bataille ».
2. Donner les ordres au clic droit, puis « Lancer le tour ». Ia planifie en même temps.
3. Regarder. On peut mettre en pause, ralentir, revenir en arrière et revoir le tour.

Le bouton « Commandes » montre les gestes en images. A et E tournent la carte, ZQSD ou les flèches la déplacent.
En mode normal, on ne voit que ce que voient ses troupes, et Ia suit la même règle.
L'adversaire suit des règles écrites, pas un réseau de neurones : c'est le sujet des arcs 12 à 14.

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

Le plan complet est dans [docs/contexte.md](docs/contexte.md).

## Licences

Les sons et les musiques viennent du jeu libre 0 A.D., © Wildfire Games, sous licence
CC BY-SA 3.0 : voir [sons/LICENCE.md](sons/LICENCE.md) et [musiques/LICENCE.md](musiques/LICENCE.md). La police Cardo est sous licence OFL :
voir [polices/OFL-Cardo.txt](polices/OFL-Cardo.txt).
Les mains des jumeaux sont calculées à partir d'un modèle sous licence MIT, © 2019 Amazon : voir
[jeu/mains/LISEZMOI.md](jeu/mains/LISEZMOI.md).
