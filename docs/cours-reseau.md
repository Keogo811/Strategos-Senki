# Les réseaux de neurones du jeu

Deux petits réseaux, entraînés sur les batailles du jeu. Ce cours dit ce qu'ils font, comment ils ont
appris, ce qui a raté, et comment les refaire sur ton ordinateur. Compte une heure.

| | Le coup d'œil | L'instinct |
|---|---|---|
| Question | Qui va gagner ? | Quel plan ? |
| Entrée | toutes les troupes, une par une | la situation en 32 nombres, et 200 nombres venus du coup d'œil |
| Sortie | une chance, de 0 à 1 | une chance pour chacun des 15 plans |
| Poids | environ 19 000 | environ 6 600 pour chaque jumeau |
| Code | `entrainement/coup_d_oeil.py` | `entrainement/generations.py` |
| Où on le voit | observateur, campagne, force « Maître » | école des jumeaux, forces « Élève » et « Maître » |

## 1. Le coup d'œil

**Les données.** `entrainement/fabriquer.js` joue des batailles entières entre deux généraux tirés au sort :
toutes les armées, toutes les cartes, tous les temps. À chaque tour il note ce qu'on voit, et à la fin qui a
gagné. 7 200 batailles donnent 108 531 instants.

**Les traits.** Une troupe devient 38 nombres entre -1 et 1 environ : effectif, courage, fatigue, « prise de
flanc », distance de l'ennemi le plus proche… La liste est dans `ia/traits.js`. Le même fichier sert à
l'entraînement et au jeu. Deux versions du calcul finiraient par donner deux résultats.

**Le réseau.** Une armée n'a ni taille fixe, ni ordre. Alors :

1. chaque troupe passe dans le même petit réseau (38 → 48 → 48) ;
2. on additionne les réponses du camp, et on garde aussi la plus forte ;
3. une « tête » (200 → 64 → 32 → 1) compare les deux résumés.

Ça s'appelle *Deep Sets*. Changer l'ordre des troupes ne change rien, et une troupe de plus ne casse rien.

**La symétrie.** Si Io a 70 %, Ia doit avoir 30 %. On ne l'apprend pas, on le construit : le réseau calcule
`note(moi, lui) - note(lui, moi)`. Un test vérifie que la somme fait toujours 100 %.

**Le résultat**, sur 900 batailles jamais vues :

| | Bonne réponse |
|---|---|
| Témoin : « le plus fort gagne » (rapport des forces et courage) | 67,7 % |
| Coup d'œil, tous instants | 81,0 % |
| Coup d'œil, avant le premier ordre | 76,2 % |

Il est aussi bien réglé : quand il dit 25 %, ça arrive 32 fois sur 100 ; quand il dit 85 %, 86 fois.

**Ce qui a raté.** La première version apprenait par cœur : après deux passages, elle devenait meilleure sur
les batailles connues et moins bonne sur les nouvelles. Deux remèdes : cacher une troupe sur huit au hasard,
et garder les poids du meilleur passage, pas du dernier.

## 2. L'instinct

Personne ne lui dit la bonne réponse : elle n'est écrite nulle part. Il y a eu quatre essais.

**Essai 1, le renforcement.** Les jumeaux jouent l'un contre l'autre ; si on gagne, le plan choisi devient plus
probable. Après huit générations, aucun progrès mesurable. Une bataille entière ne donne qu'un seul
renseignement, gagné ou perdu, et le hasard y pèse trop.

**Essai 2, les rêves.** On arrête une bataille, et on simule dix minutes de suite avec chacun des quinze plans.
Le coup d'œil juge chaque fin. Un arrêt donne donc quinze notes au lieu d'une. L'instinct devait imiter le
meilleur rêve. Il a fait moins bien que quelqu'un qui choisirait toujours « attendre de pied ferme ».

**Essai 3, les mêmes rêves, une autre perte.** Au lieu d'imiter le meilleur, il cherche les chances qui
donnent la meilleure note *en moyenne* : la somme des chances multipliées par les avantages. Un plan presque
aussi bon n'est plus une faute.

**Essai 4, il emprunte les yeux de l'autre.** Le coup d'œil a vu cent mille instants, et ses résumés disent beaucoup d'une
armée. On les donne à l'instinct, en plus de la situation. Il n'a plus à apprendre à lire, seulement à
décider. Ça s'appelle l'apprentissage par transfert. C'est celui qui sert.

Comparés sur les mêmes 1 186 leçons, chaque fois sur la part qu'ils n'ont pas vue. 0 : un plan au hasard ;
100 : le meilleur des quinze rêves.

| | Io | Ia |
|---|---|---|
| Quelqu'un de têtu : toujours le même plan | 30 | 16 |
| Essai 3, la situation seule | 33 | 26 |
| Essai 4, avec les yeux du coup d'œil | 35 | 33 |

Le témoin têtu est important. Sans lui, 35 aurait l'air d'un beau résultat pour Io. En vrai, avec si peu de
leçons, il a surtout appris qu'attendre de pied ferme est rarement idiot. Ia, elle, a appris davantage.

Les poids fournis ont 3 388 leçons, en 15 générations. Sur les six dernières, chaque fois avant de les apprendre, le
plan d'Io vaut 4,4 points de plus qu'un plan au hasard (le têtu : 3,9), celui d'Ia 3,4 (le têtu : 0,9). Un point, c'est
à peu près une chance de gagner sur cent. La courbe est dans « L'école des jumeaux », les batailles dans
[equilibrage.md](equilibrage.md).

**100 n'existe pas.** Les rêves aussi se trompent : deux séries de rêves du même instant ne se ressemblent qu'à
moitié (corrélation 0,5). Quelqu'un qui rêve vraiment, puis qu'on juge avec d'autres rêves, n'atteint que
60 environ. C'est le vrai plafond.

**Io et Ia.** Même réseau, mêmes batailles, mêmes rêves. Une seule ligne change, dans `ia/reves.js` : 20 % de la
note vient de ses hommes sauvés pour Io, des hommes tués en face pour Ia.

**Les générations.** À chaque génération, l'élève du moment joue les batailles où l'on prendra les leçons
suivantes. AlphaZero marche comme ça : jouer, chercher, apprendre de sa recherche.

## 3. Dans le jeu

`ia/reseau.js` refait les mêmes calculs sans bibliothèque : multiplier, additionner, mettre à zéro ce qui est
négatif. `tests/reseau.test.js` vérifie que le navigateur et Python donnent le même chiffre, et que la descente
de gradient écrite à la main descend vraiment.

- **Élève** : l'instinct seul. Il ne simule rien, il répond en une milliseconde.
- **Maître** : l'instinct propose six plans, on les simule, le coup d'œil juge la fin.

Est-ce que ça bat les règles écrites ? Les mesures sont dans [equilibrage.md](equilibrage.md).

## 4. Refaire l'entraînement

Les poids fournis ont été entraînés avec `entrainement/mini_torch.py` : je n'avais pas PyTorch dans mon espace
de travail, alors j'ai écrit les morceaux utiles avec numpy. Un test compare ses gradients à un calcul direct. Les scripts
utilisent le vrai PyTorch dès qu'il est installé, sans rien changer. Dans PowerShell, à la racine du projet :

    python -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install numpy torch
    node entrainement/fabriquer.js 1 600 donnees/a
    python entrainement/coup_d_oeil.py donnees
    python entrainement/generations.py 10 60

- 600 batailles demandent une dizaine de minutes et donnent un coup d'œil moins bon : c'est normal.
- `generations.py` peut être arrêté et relancé : il relit les leçons déjà rêvées.
- `python entrainement/generations.py` écrase `ia/poids/instincts.json`. `git checkout ia/poids tests/exemples-reseau.json` remet les poids fournis.

Pour mesurer : `node entrainement/mesurer.js maitre:ia rivale 20`.

## 5. Pour vérifier que tu as compris

1. Pourquoi additionner les réponses des troupes plutôt que les mettre bout à bout ?
2. Que se passerait-il si on mélangeait les instants d'une même bataille entre l'entraînement et le contrôle ?
3. Pourquoi comparer à « le plus fort gagne », et pas à 50 % ?
4. Pourquoi quinze notes par arrêt valent mieux qu'une victoire ?
5. Mets 0,5 au lieu de 0,2 dans `ia/reves.js`, relance trois générations. Qu'est-ce qui change chez Ia ?

<details><summary>Réponses</summary>

1. L'ordre et le nombre des troupes ne veulent rien dire. Bout à bout, il faudrait une entrée fixe, et il
   apprendrait que « la troupe numéro 3 » compte.
2. Il reconnaîtrait la bataille et réciterait la fin. Le score serait magnifique, et faux.
3. Le rapport des forces donne déjà 68 %. Un réseau à 70 % n'aurait presque rien appris.
4. On compare les plans dans la même situation, avec les mêmes dés : l'écart vient du plan, pas de la chance.
5. Elle préfère les plans qui tuent, même quand ils font perdre plus souvent.

</details>
