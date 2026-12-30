# STRATEGOS SENKI : contexte pour une nouvelle session Claude

Version du 29 décembre 2026.
Dépôt : https://github.com/Keogo811/Strategos-Senki (à moi, Keogo).
Ce document remplace celui du Censeur, projet écarté.


## 0. PROMPT À COLLER DANS LA NOUVELLE SESSION

Bonjour, c'est Keogo. On travaille sur Strategos Senki : un jeu de stratégie antique
dans le navigateur, vu du haut. Deux généraux, Io (moi) et Ia (la machine),
planifient en même temps, puis regardent la bataille sans pouvoir intervenir.

Lis d'abord en entier docs/contexte.md dans le dépôt. Il sépare ce que j'ai décidé, ce qui est
seulement proposé, et ce qui reste ouvert. Ne code rien tout de suite.

Commence par me dire en cinq lignes maximum ce que tu as compris et ce qui te
semble risqué. Puis on reprend au premier arc non terminé (voir le README).


## 1. LE JEU EN BREF

1. Je déploie mon armée sur une carte avec un vrai relief.
2. Io et Ia donnent leurs ordres pendant le même tour, sans voir ceux de l'autre.
3. La bataille se joue seule, vue du haut. Personne n'intervient.
4. On planifie le tour suivant à partir du résultat.
5. Après la partie, le jeu donne une leçon de stratégie tirée de MA bataille.

Référence de jeu : Lines of Battle (guerres napoléoniennes, 2D, navigateur).
But : ses commandes, sa fluidité, mais une guerre antique, plus réaliste et bien
plus belle.

Attention : Lines of Battle fonctionne DÉJÀ en tours simultanés. Ce n'est donc pas
ce qui nous distingue. Ce qui nous distingue :
- la guerre antique et la peur comme moteur du combat ;
- les ordres conditionnels ;
- un relief qui agit vraiment sur les hommes ;
- la leçon après la partie ;
- une adversaire entraînée, qui pourra apprendre mes habitudes ;
- la beauté.
Ses auteurs annoncent aussi une époque romaine pour plus tard.


L'HISTOIRE. Io et Ia sont des jumeaux. Ils s'entraînent sans fin à la stratégie, par des
batailles imaginées ensemble. C'est si intense qu'on s'y croirait. Le jeu, c'est cette
simulation. Deux généraux loin l'un de l'autre, mais c'est tout comme un duel. Le ton :
immersif, stylé, intimidant. Pendant la planification, leurs mains passent parfois sur la
carte et ils se parlent. Ils décortiquent aussi de vraies batailles (« Reproduisons Cannes »).
Inspiration : les Total War, pour les troupes qui gagnent de l'expérience.


## 2. DÉCIDÉ, PROPOSÉ, OUVERT

Décidé par moi :
- Tours simultanés, puis combat automatique sans influence.
- Pas de cases : une carte continue, vue du haut, avec relief réaliste.
- Trois armées pour commencer : Grecs, République romaine, Perse. D'autres après.
- Des unités historiques (vélites, hastati, principes, triarii, equites...).
- Ce sont des hommes vus d'en haut : aucun super-pouvoir.
- Le nombre d'ordres est limité PAR UNITÉ, pas par un sac commun à l'armée.
- Deux ordres conditionnels maximum par unité pour l'instant.
- Un camp d'origine par armée, à protéger. S'il est pris, gros malus, mais
  seulement à partir du tour SUIVANT : l'attrition demande du temps.
- Les règles viennent d'études et de sources antiques, nombreuses.
- Une leçon de stratégie après chaque partie.
- Commandes identiques à Lines of Battle : fluides et intuitives.
- Solo contre Ia. Le multijoueur, peut-être, dans un avenir lointain.
- PyTorch pour l'IA. Claude me fait un cours, me donne le code, et je fais ces
  commits moi-même pour comprendre.
- Le titre : Strategos Senki.
- Claude code le moteur et l'interface. Je dirige, je teste, je tranche et je
  fusionne. Je suis crédité comme co-auteur des commits.
- Un ordre impossible n'est pas exécuté, et le jeu explique pourquoi au tour
  SUIVANT, pas pendant la planification.

Proposé par Claude, à confirmer ou à changer :
- Un ordre principal par unité et par tour, plus deux conditionnels au maximum.
- 10 à 14 unités par camp. Un point dessiné = un homme calculé (dans les batailles historiques, 2 à 10 vrais hommes).
- Époques : Perse vers 480, Grecs vers 420, Rome vers 216 av. J.-C.
- Moteur en JavaScript sans bibliothèque, dessin en Canvas 2D, GitHub Pages.

Encore ouvert (me poser la question le moment venu, pas tout d'un coup) :
- Comment on monte en grade. Le grade fixe déjà la durée d'un tour : plus il est
  haut, plus le tour est court (5, 4, 3 ou 2 minutes de bataille).
- Le style visuel précis.
- Ce que change le mode réaliste (facile : on voit tout ; normal : on voit ce que
  voient mes troupes).
- Ce que change le choix entre Io et Ia dans le menu. Pour l'instant : rien, à part
  le nom et la couleur.


## 3. LES COMMANDES (modèle : Lines of Battle)

| Geste | Effet |
|---|---|
| Clic gauche, ou cadre tracé | sélectionner une ou plusieurs unités |
| Clic droit sur le sol | aller là, tout droit |
| Clic droit glissé | tracer le chemin à la main |
| Clic droit maintenu sur l'unité, puis glisser | la tourner sur place |
| Clic droit glissé avec plusieurs unités | les répartir le long de la ligne |
| Clic droit sur un ennemi | le prendre pour cible |
| Clic droit sur un allié | le suivre, en colonne |
| Touches de 1 à 5 | type d'ordre |
| Y | effacer les ordres de la sélection |

À reprendre aussi : une flèche pleine et un fantôme qui montrent où l'unité sera
à la fin du tour, une couleur par type d'ordre, des ordres sauvegardés localement.

Types d'ordre proposés pour l'Antiquité : marcher, charger, tenir, harceler
(tirer puis esquiver), se replier face à l'ennemi.

Différence avec le modèle : un ordre interdit y est ignoré sans message. Chez nous,
il est ignoré aussi, mais le jeu dit pourquoi au début du tour suivant, comme un
rapport qui remonte du terrain.


## 4. LES ORDRES CONDITIONNELS

Forme : SI <situation> ALORS <action>. Deux au maximum par unité. En cas de
conflit, le premier de la liste gagne.

Situations de départ :
- un ennemi approche à moins d'une distance donnée ;
- mon flanc est menacé ;
- l'unité voisine s'enfuit ;
- ma cohésion devient basse ;
- l'ennemi devant moi recule.

Actions de départ : tenir, charger, se replier, se tourner vers la menace, soutenir
une unité alliée.

Limite réaliste : une unité ne réagit qu'à ce qu'elle peut voir, et avec un délai.
La relève romaine des lignes peut s'écrire ainsi : SI ma cohésion est basse ALORS
je me replie derrière les principes.


## 5. LE COMBAT : DES HOMMES, PAS DES POINTS DE VIE

Règle d'or : AUCUN BONUS MAGIQUE. Jamais « hastati : +10 % d'attaque ». Un effet
vient toujours d'une cause visible : équipement, espacement, profondeur, terrain,
fatigue, entraînement, peur.

Chaque unité porte :
- effectif, position, orientation, front et profondeur ;
- COHÉSION : les rangs sont-ils encore en ordre ?
- FATIGUE : marche, course, pente, chaleur, combat ;
- MORAL : pertes vues, flanc ouvert, voisins en fuite, camp perdu ;
- munitions pour les tireurs.

Ce que le simulateur doit reproduire :
- Le choc est court. Le combat alterne poussées et face-à-face à distance.
- Le vainqueur perd peu d'hommes, rarement plus de 5 %. Le massacre arrive quand
  une ligne fuit ou est encerclée.
- Une troupe trop serrée ne peut plus se battre. C'est la clé de Cannes.
- La fuite se propage, et une unité peut parfois se reformer.

Le camp :
- capture progressive, tant que des ennemis y restent sans opposition ;
- aucun effet pendant le tour de la prise ;
- dès le tour suivant : choc de moral, puis perte lente (plus de repos, de
  javelots, ni de lieu où se rallier).
- Risque : si piller le camp gagne toujours, tout le monde enverra sa cavalerie
  dessus. À surveiller pendant l'équilibrage.


## 6. LE RELIEF

Le relief est une altitude continue, pas une étiquette « colline ». On en déduit la
pente, la visibilité et l'écoulement de l'eau. S'y ajoute la nature du sol.

| Élément | Effets sur les hommes |
|---|---|
| Pente | vitesse, fatigue, élan de charge, portée des javelots |
| Pente en travers | la ligne se désaligne, donc perd sa cohésion |
| Crête | cache ce qui est derrière |
| Sol cassé, fossés | ouvre des trous dans une formation serrée |
| Forêt | cache, ralentit, casse les rangs, gêne la cavalerie |
| Boue, marais | fatigue, colonne étirée |
| Rivière | gués, berges raides, armée coupée en deux |
| Poussière, soleil | visibilité (plus tard) |

Une formation dense souffre plus d'un sol cassé qu'une troupe dispersée. Polybe le
dit de la phalange macédonienne : elle demande un terrain plat et dégagé.

Règle de lisibilité : le joueur doit VOIR la pente. Ombres, courbes de niveau, et au
survol d'un chemin, l'effort demandé.


## 7. LES TROIS ARMÉES

ROME, vers 216 av. J.-C. (chiffres d'une légion, d'après Polybe)
| Unité | Hommes | Rôle |
|---|---|---|
| Vélites | 1200 | javelots, écran, passent par les intervalles |
| Hastati | 1200 | première ligne : pilum, puis glaive |
| Principes | 1200 | deuxième ligne, prend la relève (singulier : princeps) |
| Triarii | 600 | lances, dernière réserve |
| Equites | 300 | cavalerie, protège les ailes |
Repères : manipule de 120 hommes, front d'une légion d'environ 400 m, pilum lancé à
une vingtaine de mètres. Espacement exact et intervalles : débattus.

GRECS, vers 420 av. J.-C. (à vérifier avec les sources avant l'arc 6)
- Hoplites : ligne serrée, lance et grand bouclier. La profondeur variait.
- Psiloi : troupes légères, frondes, javelots.
- Peltastes : javelots, plus mobiles.
- Cavalerie : protège les flancs, poursuit.
Ne pas confondre avec la phalange macédonienne aux longues piques : autre époque,
autre armée, à ajouter plus tard.

PERSE, vers 480 av. J.-C. (à vérifier avec les sources avant l'arc 8)
- Sparabara : grands boucliers d'osier devant, archers derrière.
- Immortels : infanterie d'élite.
- Cavalerie : harcèle avec arcs et javelots, menace les flancs.
Piège : nos récits sont surtout grecs. Ne pas faire des Perses une foule faible.

Ces armées n'ont pas toutes pu se rencontrer. Rome contre la Perse de Xerxès est
une bataille imaginaire, et le jeu le dit.


## 8. LES SOURCES

Chaque règle du moteur porte une étiquette dans SOURCES.md :
- SOURCE : un texte ou une étude le dit (référence précise) ;
- HYPOTHÈSE : les historiens sont divisés, on a choisi, et on dit pourquoi ;
- ÉQUILIBRAGE : c'est pour le jeu, pas pour l'histoire.

État de lecture : Claude a lu en ligne des résumés et des extraits, pas les livres
entiers. Rien n'est « prouvé » tant qu'on n'a pas ouvert le passage.

Études modernes
- Philip Sabin, Lost Battles (2007) : modèle mathématique, 36 batailles. Priorité 1.
- Philip Sabin, The Face of Roman Battle (2000)
  https://www.gwern.net/doc/history/2000-sabin.pdf
- Roel Konijnendijk, Classical Greek Tactics (2018). Compte rendu :
  https://bmcr.brynmawr.edu/?p=32189
  À retenir : environ deux tiers des batailles étudiées comportent une ruse, une
  surprise ou une recherche d'avantage de terrain.
- Konijnendijk, article de 2012 sur Platées et la puissance militaire perse
  https://scholarlypublications.universiteitleiden.nl/access/item%3A2973085/view
- James White, Bows and Spears in Achaemenid Persia (thèse, 2020)
  https://escholarship.org/content/qt9819d1v6/qt9819d1v6.pdf
- Adam Anders, thèse sur l'infanterie légère romaine (2011)
  https://orca.cardiff.ac.uk/id/eprint/29039/1/2012andersaophd.pdf
- Bret Devereaux, comment combat une légion
  https://acoup.blog/2024/02/09/collections-phalanxs-twilight-legions-triumph-part-iia-how-a-legion-fights/
- Bret Devereaux, les pulsations du combat
  https://acoup.blog/2025/12/18/intermission-battle-pulses/
- Bret Devereaux, Cannes
  https://warontherocks.com/2025/07/hannibals-double-envelopment-at-cannae/

Textes antiques
- Polybe : livre 3 (Cannes), livre 6 (armée romaine), livre 18 (légion et phalange)
  https://sourcebooks.web.fordham.edu/ancient/polybius-maniple.asp
- Hérodote (Marathon, Platées), Thucydide, Xénophon, Tite-Live, César.
- Manuels : Asclépiodote, Onasandre, Élien, Arrien, Frontin, Végèce (tardif).

Batailles à étudier
| Bataille | Leçon |
|---|---|
| Marathon, 490 | ailes fortes, centre faible |
| Platées, 479 | terrain, ravitaillement, patience |
| Délion, 424 | profondeur, cavalerie cachée par le relief |
| Leuctres, 371 | masser une aile, refuser l'autre |
| Trasimène, 217 | embuscade, terrain, brouillard |
| Cannes, 216 | encerclement, compression |
| Ilipa, 206 | changer son ordre de bataille pour tromper |
| Cynoscéphales, 197 | sol accidenté contre phalange |
| Zama, 202 | la cavalerie qui revient décide |

Cannes en trois idées : un centre qui recule sans rompre, des ailes solides qui se
rabattent, une cavalerie qui bat l'autre puis frappe dans le dos. La troisième est
aussi importante que les deux premières.
Cannes demande Carthage : on la code comme armée de TEST, pas encore jouable.


## 9. L'IA, ET À QUOI SERT PYTORCH

Les livres n'entraînent PAS le réseau directement. Un réseau de cette taille ne
lit pas Polybe. Le savoir historique entre par trois portes :
1. les règles du simulateur ;
2. des généraux simulés, chacun avec une doctrine (aile massée, centre qui cède,
   trois lignes, tir puis cavalerie, prudent) ;
3. des batailles de test, comme Cannes.
Le réseau apprend ensuite en regardant ces généraux se battre des milliers de fois.

    AVANT LE JEU                               PENDANT LE JEU (navigateur)
    simulateur sous Node                       Ia imagine environ 50 plans
          |                                          |
    milliers de batailles                      elle simule un tour pour chacun
          |                                          |
    PyTorch : « qui va gagner ? »  -- poids -->  le réseau note chaque résultat
                                   en JSON           |
                                                elle garde le meilleur

Pas d'API, pas de LLM, pas de serveur, pas de clé. Gratuit et hors ligne.

Étape 1 : Ia avec des règles écrites. Le jeu est complet sans réseau.
Étape 2 : Ia avec réseau.
Étape 3, plus tard : Ia garde un résumé de mes parties et devine mon plan.

Le réseau, point de départ :
- entrée : la liste des unités (camp, type, position, effectif, cohésion, fatigue,
  moral, pente sous les pieds, altitude relative) et l'état des camps ;
- le même petit réseau lit chaque unité, puis on fait la moyenne par camp ;
- sortie : la probabilité que Io gagne.

Honnêteté d'Ia : elle ne lit jamais mes ordres du tour en cours, et ne voit que ce
que son camp peut voir si le brouillard de guerre est choisi.

Pièges :
- Séparer entraînement et test par BATAILLE, jamais par instant. Deux instants de la
  même bataille se ressemblent, et le score serait faux.
- Si tous les généraux simulés jouent pareil, le réseau ne connaît qu'un style.
- Une faille du simulateur sera trouvée et exploitée. C'est utile : on la corrige.
- Changer une règle du moteur périme les données. Noter la version du moteur.

Seuils proposés, à fixer AVANT de mesurer :
- mieux prédire le vainqueur qu'une régression logistique sur les forces totales ;
- Ia avec réseau gagne au moins 55 % de 400 batailles contre Ia avec règles, à
  armées égales et camps échangés ;
- moins de 3 secondes de réflexion par tour.
Si un seuil n'est pas atteint, on l'écrit dans le README et on corrige.


## 10. LA LEÇON APRÈS LA PARTIE

Pas de LLM : le moteur garde un journal, et la leçon en est tirée.
1. LE FAIT : « tour 3, ton aile droite a fui ».
2. LA CAUSE : flanc ouvert, montée en courant, réserve jamais engagée.
3. L'ESSAI : le jeu rejoue ce tour avec un autre ordre et montre la différence.
4. L'HISTOIRE : une bataille réelle comparable, avec sa source.

Une à trois leçons par partie, pas plus. La leçon explique, elle ne se moque pas.
Un seul rejeu ne prouve rien : le refaire avec plusieurs graines avant d'affirmer.


## 11. TECHNIQUE

- Un seul moteur JavaScript, sans affichage, utilisé par le jeu ET par Node pour
  fabriquer les données. Jamais deux moteurs, sinon ils divergent.
- Temps découpé en petits pas fixes. Hasard contrôlé par une graine : même graine et
  mêmes ordres donnent la même bataille.
- Le rejeu utilise les positions enregistrées, sans tout recalculer.
- Affichage séparé : il lit l'état, il ne le modifie jamais.
- Le plus difficile : faire pivoter et se croiser des formations sans chevauchement.

Structure proposée :
    moteur/      temps, mouvement, combat, moral, relief
    armees/      rome, grecs, perse, carthage-test (données seulement)
    ia/          regles, reseau, poids.json
    jeu/         affichage, commandes, lecon
    entrainement/  Python et PyTorch
    tests/       node --test
    SOURCES.md  DECISIONS.md  AI_USAGE.md  README.md

Prérequis : Node, Python, PyTorch version processeur, Git, un dépôt GitHub.

Tests de bon sens du simulateur :
- deux armées identiques en miroir : environ 50 % de victoires ;
- le vainqueur d'un choc frontal perd peu d'hommes ;
- la même unité attaquée de dos cède plus vite que de face ;
- monter une pente en courant fatigue plus que marcher sur le plat ;
- Cannes : l'encerclement est POSSIBLE, sans règle spéciale « Cannes ».


## 12. LE STYLE

- Beaucoup plus beau que Lines of Battle. C'est un objectif, pas un détail.
- Pas de design standard « GAFAM ». Personnel, mais lisible.
- Proposition : une carte peinte vue du ciel, ombres du relief, herbe couchée par
  les colonnes, poussière des charges, traces laissées par le combat.
- Les hommes restent de petits points vivants : les rangs ondulent et se défont. On
  doit voir qu'une unité va fuir avant de lire un chiffre.
- Ne pas copier les graphismes, textes ou sons de Lines of Battle.


## 13. LE PLAN PAR ARCS

| Arc | Ce qu'on fait | C'est fini quand |
|---|---|---|
| 1 | Carte continue, altitude, ombres | je lis la pente au premier coup d'œil |
| 2 | Unités en points, sélection, chemins, rotation | c'est fluide à la souris |
| 3 | Deux camps, tour simultané, lecture du combat | un tour complet se joue |
| 4 | Choc, cohésion, fatigue, moral, fuite | deux lignes se battent et l'une fuit |
| 5 | Relief réel, flancs, visibilité | la même attaque échoue en montée |
| 6 | Grecs, ordres conditionnels | un repli prévu s'exécute seul |
| 7 | Rome, relève des lignes | les principes remplacent les hastati |
| 8 | Perse, tir et munitions | elle se joue autrement que les deux autres |
| 9 | Camps, Ia avec règles | une partie entière a un gagnant |
| 10 | Journal et leçon | je comprends pourquoi j'ai perdu |
| 11 | Batailles automatiques, équilibrage, Cannes | les tests de bon sens passent |
| 11.1 à 11.6 | Général au choix, vrais effectifs, un homme pour un homme, leçon jouée, poche et poursuite, portraits, dialogues, menu, nouvelles troupes | un nouveau joueur comprend le délai des ordres |
| 12 | Cinq nations, huit généraux, ouvrages et sièges, ciel, moments d'histoire | on assiège Alésia |
| 13 | Décors vus par les yeux d'un soldat | plus jamais d'écran vide |
| 14 | Portraits retouchés et animés, visages des généraux | Keogo reconnaît ses jumeaux |
| 15 | Deux réseaux de neurones, école des jumeaux, observateur, cours | mêmes nombres qu'en Python, et le résultat contre les règles est écrit, bon ou mauvais |
| 16 | Trois campagnes | une histoire entière se joue |
| 17 | Mode réaliste | on a envie de placer son général au bon endroit |
| 18 | Cartes, menu, documents | tout est relié depuis le menu |
| 19 | Les Thermopyles refaites, en deux versions ; un verdict juste ; le lien vers les livres | on passe par la montagne, et on sait pourquoi on a gagné ou perdu |
| 19.1 | Les huit généraux repeints d'après des marbres antiques. Les jumeaux restent le dessin de Keogo | Keogo reconnaît chaque général |
| 19.2 | Le menu pour bâtir se range | rien ne cache la carte quand on place ses troupes |
| 20 | Les Germains. Des troupes propres à César, à la Macédoine, à l'Épire et aux Parthes. Sardes, Chéronée, Aix, Teutobourg. Cyrus, Léonidas, Philippe II, Marius, Pompée, Arminius | chaque nation se joue autrement |
| 20.1 | Cinq batailles des livres (Platées avec Léonidas, lac Régille, Bénévent, Tunis, les mercenaires), Héraclée racontée par ceux qui y étaient, 160 récits des anciens, le vrai nombre d'éléphants, un README complet | on joue une bataille du livre, et on sait ce qui est vrai |
| 21 | Le cours en vrai : Keogo refait l'entraînement avec PyTorch | j'explique chaque couche |
| 22 | Mise en ligne | jouable depuis un lien |

Points d'arrêt :
- Après 3 : je joue un tour et je décide du format (tours, durée).
- Après 5 : si regarder la bataille n'est pas prenant, on corrige avant d'avancer.
- Après 15 : si le réseau n'apporte rien, on le dit.

Le 30/12/2026, l'ancien plan (12 à 14 : cours et réseau, 15 : mise en ligne) a été remplacé par celui-ci.

Plus tard : multijoueur, téléphone, la campagne de Pyrrhus ou de Vercingétorix.


## 13 bis. IO ET IA DANS LES LIVRES

Leurs livres sont en ligne : https://kriegsenki.keogo.workers.dev (Krieg Senki, de Keogo). Avant d'écrire une
phrase des jumeaux sur une époque qu'ils ont vécue, lire l'arc qui en parle.

Les Thermopyles (arc 2, Sparte, première partie, actes 7.5 à 10) : Io est l'un des Trois Cents, à la gauche de
Léonidas. Il traque Éphialtès et traverse le camp perse, mal gardé. Ia mène les Frondeuses de Gorgô, qui
arrêtent les Immortels dans le sentier. Le sixième jour, les Grecs chargent jusqu'au camp et le brûlent. Io est
blessé au pied. Il convainc Léonidas de rentrer vivant : c'est la « première déviation » de cette histoire.
Dans le jeu, « Thermopyles » suit Hérodote, et « Première déviation » suit le livre.

Les autres batailles des livres (`batailles/uchronies.js`) :

- **Platées**, 479 (arc 2, première partie, acte 12) : Léonidas, blessé, commande depuis une plateforme. Alkéos pousse à
  droite, Io mène les Léontides. Des cavaliers sortent de la forêt du nord et prennent la phalange à revers. Ia est à Sparte,
  avec Gorgô, face à la révolte des Hilotes.
- **Lac Régille** (arc 3, acte 10) : cent talents, trois mois d'exercices, une première défaite à Aricie, puis Camille perce
  l'aile droite. Les jumeaux s'échappent. Le livre ne date pas la bataille ; « vers 386 » est notre lecture.
- **Héraclée, Ausculum, Bénévent** (arc 3, actes 11 et 12) : Io commande les Tarentins, Ia la logistique, Pyrrhus se moque
  d'elle. À Bénévent, Io arrive deux heures trop tard.
- **Tunis**, 255 (arc 4, acte 4) : Io prend la place de Xanthippe. Trente-sept éléphants, vingt mille mercenaires.
- **Guerre des Mercenaires** (arc 4, acte 7) : les jumeaux sont avec les révoltés, Hamilcar gagne et les laisse partir en bateau.

Pas dans le jeu, trop petites ou impossibles à jouer ici : la défense de Syracuse (surtout navale), les raids de Véies, la
vallée de l'Isclero contre les Samnites (sans vainqueur), l'Illyrie. Les livres publiés s'arrêtent vers 229 : les jumeaux
n'ont pas encore vécu Trasimène, Cannes ni la suite.

## 14. MA MÉTHODE

- Une micro-étape à la fois, testable en moins d'une minute. Attendre mon « OK » ou
  « problème : <message exact> ».
- Windows, PowerShell. Commandes exactes, sans le « PS> ». Pas de carte graphique.
- Pas de compliments. Remets en question mes idées et les tiennes.
- Chaque compromis en une phrase. Simple et fiable avant complexe. Zéro budget.
- Un commit par arc : « Arc X : description ».
- Arc 20 : d'abord le cours, puis je refais l'entraînement moi-même.
  À la fin, demande-moi d'expliquer avec mes mots.
- Code : une branche et une pull request que je fusionne. Le réseau : mes commits.
- AI_USAGE.md dit clairement ce que Claude a écrit, y compris le réseau.
- DECISIONS.md : choix, alternative, raison.


## 15. PREMIÈRE ÉTAPE : ARC 1

Une page qui montre une carte vue du haut : une colline, une crête, une vallée, une
rivière. Altitude continue, ombres, courbes discrètes. En passant la souris :
altitude et pente du point.

Test : sans rien lire, je montre du doigt où je placerais mes archers et par où je
n'attaquerais jamais. Si j'hésite sur ce qui monte ou descend, l'arc n'est pas fini.
