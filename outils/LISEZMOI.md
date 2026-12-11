# Outils (pas servis par l'appli)

- `lot.py` : intègre un lot d'images d'exercices (format 2:1). Lit l'ID au début du nom de fichier (`221_….png`), retrouve l'exercice dans le CSV, convertit en WebP 1600×800 dans `images/exercises/`, ajoute « nom → fichier » dans `EXERCISE_IMAGES_V3` (`js/exercise-visuals.js`).
  Usage : `python3 outils/lot.py <dossier_du_lot>` (nécessite Pillow).
- `awakened_images_exercices.csv` : liste maître des images d'exercices (ID, fichier, exercice, personnage, lieu, prompt). Prochain ID à faire : 261 ; manquent encore 213, 214, 221-231, 233-235, 247, 253, 258.
