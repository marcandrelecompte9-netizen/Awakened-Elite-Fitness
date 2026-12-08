# Intègre un lot d'images d'exercices (ChatGPT, 2:1) dans l'appli.
# Usage (depuis la racine du repo) : python3 outils/lot.py <dossier_du_lot>
# - lit l'ID au début du nom de fichier (001_…png), retrouve l'exercice dans le CSV maître
# - convertit en 1600×800 WebP dans images/exercises/
# - ajoute « nom → fichier » dans EXERCISE_IMAGES_V3 (js/exercise-visuals.js)
import csv, glob, json, os, re, sys
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV = os.path.join(REPO, 'outils', 'awakened_images_exercices.csv')
lot = sys.argv[1]
rows = {r[0]: r for r in csv.reader(open(CSV, encoding='utf-8-sig'))}
ajouts = []
for f in sorted(glob.glob(os.path.join(lot, '**', '*.*'), recursive=True)):
    m = re.match(r'(\d{3})[_\- ]', os.path.basename(f))
    if not m or not f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        continue
    r = rows.get(m.group(1))
    if not r:
        print('ID inconnu', f); continue
    nom, fichier = r[2], r[1]
    im = Image.open(f).convert('RGB')
    w, h = im.size
    if abs(w / h - 2) > 0.08:
        print('FORMAT', f, im.size)
    im.resize((1600, 800), Image.LANCZOS).save(os.path.join(REPO, 'images/exercises', fichier), 'WEBP', quality=82, method=6)
    ajouts.append((nom, fichier))
    print(m.group(1), fichier, '←', nom)

p = os.path.join(REPO, 'js/exercise-visuals.js')
s = open(p, encoding='utf-8').read()
deb = s.index('var EXERCISE_IMAGES_V3 = {')
fin = s.index('};', deb)
bloc = s[deb:fin]
lignes = ''
for nom, fichier in ajouts:
    cle = json.dumps(nom, ensure_ascii=False)
    if cle + ':' in bloc:
        continue
    lignes += ',\n  ' + cle + ': ' + json.dumps(fichier, ensure_ascii=False)
bloc2 = bloc.rstrip() + lignes + '\n'
s = s[:deb] + bloc2 + s[fin:]
open(p, 'w', encoding='utf-8').write(s)
print(len(ajouts), 'images')
