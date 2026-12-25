# Version 11.0 – Courbes mesurées et indices locaux de modulation

La V10 imposait une preuve de phrase complète : nombre minimal de notes et degrés, durée, couverture, répétition et retour à une tonique. Elle pouvait donc ne montrer aucun changement sur un extrait rapide ou mixte. La V11 conserve la recherche de phrases sur toutes les toniques du référentiel choisi, puis utilise, si cette preuve est insuffisante, des fenêtres locales chevauchantes sur la tonique de référence. Les indices locaux répétés et les degrés distinctifs permettent une hypothèse de changement, en orange. Ils ne constituent pas une identification certaine, ni une nouvelle preuve de justesse.

Carte : tracé réel des hauteurs mesurées au fil du son, auto-affichage après import ; ligne cyan pour les hauteurs mesurées, points orange pour la dominante incertaine en cas de spectre complexe ; les coupures représentent les passages sans mesure. Lignes entre nœuds : vert pour une transition estimée par phrases, orange pointillé pour un indice local, gris pour les suggestions théoriques. La courbe temporelle affiche le curseur et les changements estimés ; toucher une position permet la relecture du passage si le fichier a été conservé. La courbe est disponible aussi dans Bilan et les archives V11. Les anciennes archives utilisent leurs notes stables disponibles ; réimporter l'audio pour créer un nouveau tracé. La carte ouvre le sélecteur tous fichiers pour faciliter l'import. La séparation Tunisie/Orient et les exercices restent disponibles.

## Contrôles effectués
Extrait original synthétique de 11,34 s, passage théorique Hijaz Ré vers Bayati Ré à 5,67 s, phrases rapides sans conclusion sur la tonique. V10 : 28 notes stables, 0 changement. V11 : 28 notes stables, 131 mesures de hauteur, 1 indice local de changement à 6,144 s. Les tests V10 (phrase complète, Hijaz seul, silence, faible amplitude, modulation de tonique) sont conservés ; un test rapide restant en Hijaz n'a pas généré de changement. Un ancien extrait complexe a produit 200 mesures de hauteur, aucune modulation exploitable ; ce test utilisait les fenêtres conservées du détecteur précédent et n'est pas le fichier utilisateur de 37 s. Courbes sur Carte, Bilan, archive et interaction d'écoute testées en navigateur avec pont natif simulé. APK signé même certificat de test, code natif identique à V10. Pas de test sur téléphone physique ni de validation musicologique indépendante.

## Reproduction des tests
Depuis le projet, avec JDK, Python (numpy/playwright), navigateur Chromium Playwright :
```sh
python tests/generate-v10-fixtures.py
python tests/generate-v11-fixtures.py
python tests/assemble-v11-preview.py
mkdir -p .build/v11/classes
javac -d .build/v11/classes app/src/main/java/com/dilcan/musicai/{PitchDetector,SpectralEvidence}.java tests/RealAudioFrames.java
for f in fixture same silence weak transposed; do
 java -cp .build/v11/classes RealAudioFrames .build/v10/$f.pcm > .build/v11/$f-frames.csv
done
for f in rapid rapid-same; do
 java -cp .build/v11/classes RealAudioFrames .build/v11/$f.pcm > .build/v11/$f-frames.csv
done
python tests/v11-continuous-test.py
```
Les fichiers audio synthétiques sont générés localement ; aucun enregistrement privé n'est inclus. Le cas mixed est facultatif (il nécessite son CSV de fenêtres réelles). CHROMIUM_PATH peut sélectionner un exécutable Chromium local. Les notes rapides ne servent pas directement à noter la justesse. Pour un ṭab‘ sans référence calibrée, apprendre la gamme ; la courbe de hauteur fonctionne indépendamment de cette référence. L'analyse monophonique ne sépare pas les instruments ; la reconnaissance d'un vrai maqâm reste expérimentale.
