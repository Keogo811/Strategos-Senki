# Fabriquer les décors

Ces programmes ne servent pas à jouer. Ils ont fabriqué les images de `jeu/decors/` et de `jeu/engins/`.

1. Récupérer le dossier `binaries/data/mods/public/art` de [0 A.D.](https://github.com/0ad/0ad) (environ 5 Go).
2. Installer `numpy` et `opencv-python`.
3. Compiler le traceur : `gcc -O3 -march=native -ffast-math -shared -fPIC -o libtrace.so traceur.c -lm -lpthread`
4. Rendre une scène : `ART_0AD=/chemin/vers/art/ python3 scenes.py phalange 1440 14`

`traceur.c` suit des rayons de lumière : soleil, ciel, feux, poussière, profondeur de champ. `modeles.py` lit
les soldats, leurs habits et leurs poses. `scenes.py` décrit chaque tableau, `engins.py` les machines vues du ciel.
Il a été écrit pour ce projet.

Les modèles sont © Wildfire Games, sous licence CC BY-SA 3.0 : les images le sont donc aussi.
