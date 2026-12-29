# Strategos Senki

Un jeu de stratégie antique vu du haut, dans le navigateur. Deux généraux, Io et Ia,
donnent leurs ordres pendant le même tour, puis regardent la bataille sans pouvoir
intervenir. Io, c'est toi. Ia est une machine.

Projet de [Keogo](https://github.com/Keogo811), développé avec Claude. Le partage du
travail est noté dans [AI_USAGE.md](AI_USAGE.md).

## Lancer le jeu

Il faut [Node](https://nodejs.org) 22 ou plus. Rien à installer d'autre.

    npm start

Puis ouvrir http://localhost:8080. Tests : `npm test`.

Options dans l'adresse : `?graine=7` dessine une variante du même terrain,
`?duree=180` essaie des tours de 180 secondes au lieu de 120.

## Où on en est

- [x] Arc 1 : une carte continue, avec un relief qu'on lit d'un coup d'œil
- [x] Arc 2 : les unités, leurs chemins, leur orientation
- [x] Arc 3 : deux camps, un tour simultané, le film du combat
- [x] Arc 4 : choc, cohésion, fatigue, moral et fuite
- [ ] Arc 5 : relief réel, gués, bois et visibilité

Le plan complet est dans [docs/contexte.md](docs/contexte.md).
