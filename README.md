# Strategos Senki

**Simulateur de bataille antique**, dans le navigateur, sans rien installer.

**[Jouer en ligne](https://keogo811.github.io/Strategos-Senki/)**, sur ordinateur, avec une souris.

![Le menu : Io et Ia devant une armée romaine](docs/images/menu.webp)

Tu es général. Tu places tes troupes, tu dessines tes ordres, puis tu lances le tour et tu ne peux plus rien changer.
Tes messagers partent à cheval. En face, quelqu'un a fait la même chose, en même temps que toi.

C'est quatre choses à la fois :

- **un jeu de stratégie**, où tout se décide avant le choc ;
- **un simulateur**, où chaque homme dessiné est un homme calculé ;
- **une uchronie**, celle de *Krieg Senki*, les livres de Keogo ;
- **une leçon d'histoire et d'art de la guerre**, avec ses sources.

| | |
|---|---|
| Batailles | 22 historiques, de Sardes (547 av. J.-C.) à Teutobourg (an 9), et 6 venues des livres |
| Campagnes | Hannibal, César, Alexandre |
| Armées | 10 nations, 36 armées, 93 troupes |
| Généraux | 14, chacun avec sa façon de se battre |
| Récits des anciens | 160, chacun avec sa source |

> **Conçu et dirigé par [Keogo](https://github.com/Keogo811).** Le code est écrit avec une IA, Claude, sous sa direction constante :
> il fixe le but de chaque arc, joue, refuse, fait refaire, et rien n'entre dans le jeu sans qu'il l'ait fusionné lui-même.
> Qui a fait quoi, arc par arc : [AI_USAGE.md](AI_USAGE.md).

**Aller à :** [jouer](#lancer-le-jeu) · [un tour](#un-jeu-de-stratégie) · [le simulateur](#un-simulateur) · [les livres](#une-uchronie) · [l'histoire](#une-leçon-dhistoire-et-dart-de-la-guerre) · [les modes](#les-modes-de-jeu) · [les généraux](#les-généraux) · [l'IA](#lia-den-face) · [la méthode](#la-méthode)

## Lancer le jeu

En ligne : https://keogo811.github.io/Strategos-Senki/

Pour débuter : « Première bataille », cinq minutes.

Chez soi, il faut [Node](https://nodejs.org) 22 ou plus. Aucune bibliothèque à installer.

    git clone https://github.com/Keogo811/Strategos-Senki.git
    cd Strategos-Senki
    npm start

Puis ouvrir http://localhost:8080.

## Un jeu de stratégie

![Choisir une troupe, charger, tracer un chemin, lancer le tour](docs/images/ordres.webp)

Un clic pour choisir une troupe, un clic droit pour l'ordre, un glissé pour dessiner son chemin. Puis « Lancer le tour ».

- **Un ordre voyage.** Il part de ton général, à cheval. Une troupe loin de lui obéit plus tard, et suit son ancien ordre jusque-là.
- **Un ordre peut être refusé.** Une troupe au corps à corps ne manœuvre plus. On te dit pourquoi, mais au tour suivant.
- **On prévoit.** Chaque troupe peut recevoir deux consignes d'avance : « si on me prend de flanc, faire face », « si la ligne de devant cède, prendre sa place ».
- **Ton grade compte.** Un centurion ne peut changer ses ordres que toutes les cinq minutes de bataille, un consul toutes les deux. Moins on corrige, plus il faut prévoir.

![Les troupes et leurs fiches](docs/images/troupes.webp)

## Un simulateur

![La bataille de Tunis, vue du ciel, en accéléré](docs/images/bataille.webp)

Il n'y a pas de points de vie, et aucun bonus magique. Une troupe a des hommes, des rangs, du souffle et du courage.

- **On ne tue pas une armée, on l'effraie.** Les hommes meurent surtout en fuyant. Une troupe encerclée, elle, n'en sort pas.
- **De côté, une ligne ne tient presque pas.** Un bouclier ne couvre que devant.
- **Courir, monter, se battre : tout fatigue.** Des hommes épuisés frappent mal et cassent vite.
- **Le terrain décide.** Pente, bois, gués, marais, brouillard, neige, chaleur, vent de poussière.
- **Les vrais effectifs**, même très inégaux. L'inégalité fait partie du problème.

![À Cannes, la cavalerie enfonce une ligne](docs/images/charge.webp)

Chaque règle est notée dans [SOURCES.md](SOURCES.md) avec son étiquette : *source*, *hypothèse*, *équilibrage* ou *uchronie*. Quand un chiffre
vient de nous et pas d'un texte ancien, c'est écrit.

![Quatre terrains : la neige, les lignes d'Alésia, une oasis, la plaine d'Aix](docs/images/terrains.webp)

## Une uchronie

![Io et Ia avant la bataille de Tunis](docs/images/jumeaux.webp)

Io et Ia sont jumeaux. Sparte les appelait ses démons. Exilés loin à l'est, ils s'assoient face à face et rejouent de tête les guerres
qu'ils ont vues. Tu es l'un des deux.

Leur vie est racontée dans **[Krieg Senki](https://kriegsenki.keogo.workers.dev)**, les livres de Keogo, à lire en ligne. Six batailles en viennent :

| Bataille | Ce que dit l'histoire | Ce que raconte le livre |
|---|---|---|
| [Première déviation](https://kriegsenki.keogo.workers.dev/acte.html#a2-1-10), 480 | Léonidas meurt aux Thermopyles | Le sixième jour, les Grecs sortent du passage et brûlent le camp perse |
| [Victoire antique](https://kriegsenki.keogo.workers.dev/acte.html#a2-1-14), 479 | Pausanias gagne à Platées | Léonidas commande depuis une planche, et les femmes de Sparte sauvent la phalange |
| [Le lac Régille](https://kriegsenki.keogo.workers.dev/acte.html#a3-10), vers 386 | Une bataille à moitié légendaire, un siècle plus tôt | Les jumeaux mènent les Latins contre Camille et ses manipules |
| [Deux heures trop tard](https://kriegsenki.keogo.workers.dev/acte.html#a3-12), 275 | Pyrrhus perd à Bénévent | Io arrive avec deux mille hommes, après la fin. À toi de tenir jusque-là |
| [Tunis](https://kriegsenki.keogo.workers.dev/acte.html#a4-4), 255 | Le Spartiate Xanthippe bat Régulus | Ce Spartiate, c'est Io |
| [La solde impayée](https://kriegsenki.keogo.workers.dev/acte.html#a4-7), vers 240 | Hamilcar écrase ses mercenaires révoltés | Les jumeaux sont avec les révoltés, et savent qu'ils vont perdre |

Une bataille du livre porte toujours la marque « Uchronie », et sa page dit ce qui est vrai. On ne mélange jamais les deux.

![La page de Tunis, avec la part de l'histoire et celle du livre](docs/images/uchronie.webp)

## Une leçon d'histoire et d'art de la guerre

![La leçon après la bataille : le fait, la cause, l'essai, l'histoire](docs/images/lecon.webp)

Après une bataille, le jeu cherche le tour où tout s'est joué. Il te donne le fait, la cause, puis il rejoue ce tour huit fois avec un
autre ordre pour vérifier que c'était mieux. Tu peux regarder les deux versions. Et il cite un général à qui c'est arrivé.

« Ce qui s'est vraiment passé » vient ensuite, avec la source et les doutes : ce qu'Hérodote exagère, ce que César arrange.

![Les anciens racontent : 160 récits courts et leur source](docs/images/anciens.webp)

La bibliothèque réunit 160 récits d'Hérodote, Thucydide, Xénophon, Polybe, César, Tite-Live, Plutarque, Tacite, Frontin et d'autres.
[docs/anecdotes.md](docs/anecdotes.md) dit lesquels ont été relus dans le texte et lesquels restent à vérifier.

## Les modes de jeu

![La campagne d'Hannibal, au départ de Carthagène](docs/images/campagne.webp)

- **Campagnes.** Hannibal, César ou Alexandre. Une route, du pain, de l'argent, une armée qui s'use et apprend, des choix. Après chacun, on peut lire ce qui s'est vraiment passé.
- **Batailles historiques.** Vingt-deux, plus six des livres, des deux côtés. Certaines sont des sièges, avec fossés, pièges, tours et béliers.
- **Duel libre.** Treize terrains et une terre inconnue, dix nations, le ciel, l'expérience de chaque troupe, et le temps de bâtir.
- **L'école des jumeaux.** Ce que les réseaux de neurones ont appris, et de quoi les faire apprendre chez toi.
- **Première bataille.** Cinq minutes, guidées par l'autre jumeau.

Partout, on choisit sa **vue** : tout voir, ne voir que ce que voient ses troupes, ou **réaliste** (seulement autour de son général ; le reste arrive par
cavalier, en retard). Et sa **place** : général, ou observateur de deux machines qui disent ce qu'elles pensent.

![Le duel libre](docs/images/duel.webp)

## Les généraux

![Les quatorze généraux](docs/images/generaux.webp)

Chacun a ses plans, son défaut et ses phrases. Philippe recule pour faire courir l'ennemi. Pyrrhus garde ses éléphants pour la fin. Pompée est prudent un
jour de trop. Les visages sont repeints à l'encre d'après des sculptures antiques, quand il en existe.

## L'IA d'en face

Elle ne triche pas : quand ta vue est limitée à tes troupes, la sienne aussi. Ses ordres voyagent à cheval comme les tiens, et elle ne connaît jamais les tiens. (En vue réaliste, elle garde les yeux de toutes ses troupes : c'est toi qui choisis la difficulté.)

**Des règles et de l'imagination.** Avant chaque tour, elle essaie plusieurs plans dans sa tête, imagine tes réponses, simule la suite et garde le meilleur.
Elle joue avec le même moteur que toi.

**Deux réseaux de neurones**, entraînés sur les batailles du jeu, qui tournent dans le navigateur sans bibliothèque :

| | Le coup d'œil | L'instinct |
|---|---|---|
| Il répond à | Qui va gagner ? | Quel plan ? |
| Il a appris de | 108 531 instants, dans 7 200 batailles | 3 388 leçons, soit 50 820 suites imaginées |
| Résultat, sur du jamais vu | 81 % de bonnes réponses (« le plus fort gagne » : 68 %) | bat un plan au hasard 63 fois sur 100, en une milliseconde |

Io et Ia ont le même réseau. Une seule ligne change : Io compte les hommes ramenés, Ia ceux d'en face. Cela suffit à leur donner deux caractères.

![L'école des jumeaux : leur courbe d'apprentissage et leurs choix](docs/images/ecole.webp)

Et ce qui n'a pas marché est écrit aussi. Le niveau « Maître », avec ses réseaux, fait jeu égal avec les règles écrites à la main (54 % ± 14 sur 48 batailles) :
on ne peut pas dire qu'il fait mieux. Le cours complet, essais ratés compris : [docs/cours-reseau.md](docs/cours-reseau.md). Les mesures : [docs/equilibrage.md](docs/equilibrage.md).

## La méthode

L'IA a écrit vite. Ce qui a fait le jeu, c'est de savoir quoi lui demander, et quand lui dire non.

1. **Un arc, un but.** Une phrase dit quand c'est fini : « je lis la pente au premier coup d'œil », « on assiège Alésia ».
2. **Des sources avant du code.** On cherche ce que disent les anciens, on note ce qui est sûr et ce qu'on invente.
3. **On mesure.** Des batailles automatiques par centaines, et 177 tests, dont certains vérifient le bon sens : à Cannes, Carthage doit pouvoir gagner.
4. **Keogo joue et tranche.** Des sons jugés ridicules, des portraits refusés, des poursuites pas assez meurtrières : tout cela a été refait.
5. **Une branche, une pull request, une fusion.** Toujours de sa main.

Les choix et leurs raisons sont dans [DECISIONS.md](DECISIONS.md), le plan entier dans [docs/contexte.md](docs/contexte.md).

<details><summary><b>Tous les arcs</b></summary>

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
- [x] Arc 20.1 : cinq batailles des livres, cinquante et une anecdotes de plus, le vrai compte des éléphants, cette page
- [x] Arc 22 : mise en ligne, jouable depuis un lien

</details>

## Pour les curieux

`moteur/` calcule la bataille et tourne sans écran. `jeu/` la dessine et ne la modifie jamais. `ia/` réfléchit dans un fil séparé. Tout est en JavaScript,
sans bibliothèque ; l'entraînement est en Python.

    npm test

Options dans l'adresse : `?bataille=cannes&cote=1` ouvre Cannes du côté d'Hannibal, `?graine=7` dessine une variante du même terrain, `?duree=180` force la durée d'un tour.

## Licences

Io, Ia et *Krieg Senki* appartiennent à Keogo.

- **Portraits des généraux** : repeints d'après des photos de sculptures, sous plusieurs licences (domaine public, CC BY, CC BY-SA). Voir [jeu/portraits/LISEZMOI.md](jeu/portraits/LISEZMOI.md).
- **Sons et musiques** : jeu libre [0 A.D.](https://play0ad.com), © Wildfire Games, CC BY-SA 3.0. Voir [sons/LICENCE.md](sons/LICENCE.md) et [musiques/LICENCE.md](musiques/LICENCE.md).
- **Décors et engins de siège** : calculés avec des modèles de 0 A.D., même licence. Voir [jeu/decors/LICENCE.md](jeu/decors/LICENCE.md) et [jeu/engins/LISEZMOI.md](jeu/engins/LISEZMOI.md).
- **Cartes des campagnes** : données du domaine public. Voir [campagnes/cartes/LICENCE.md](campagnes/cartes/LICENCE.md).
- **Mains des jumeaux** : d'après un modèle sous licence MIT, © 2019 Amazon. Voir [jeu/mains/LISEZMOI.md](jeu/mains/LISEZMOI.md).
- **Police Cardo** : licence OFL. Voir [polices/OFL-Cardo.txt](polices/OFL-Cardo.txt).
- **Images de cette page** : captures du jeu, elles reprennent les éléments ci-dessus. Voir [docs/images/LISEZMOI.md](docs/images/LISEZMOI.md).
