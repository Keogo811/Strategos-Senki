# L'atelier des mains

Ce dossier refait les images de `jeu/mains/`. Le jeu n'en a pas besoin pour tourner.

Il faut, à côté de ces fichiers : `three/` (une copie de three.js) et `right.glb` (profil `generic-hand` du
paquet `@webxr-input-profiles/assets`, licence MIT). On sert le dossier sur le port 8099, puis :

    python3 prendre.py "pose=pointe&qui=io&k=2&niv=3&cle=56&ciel=110" io-pointe.png

`pose` : pointe, plate ou poing. `qui` : io ou ia. `k` : la finesse. `cle` et `ciel` : le nombre de lumières,
plus il y en a, plus les ombres sont douces. L'image est ensuite réduite de moitié et enregistrée en webp.
