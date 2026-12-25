# DILCAN Music AI 10.0

## Choix de départ
- Tunisie : 13 profils de ṭubū‘ (Rasd, Sika et 11 profils à calibrer).
- Orient : 7 modèles pédagogiques (Rast, Bayati, Sikah, Hijaz, Nahawand, Kurd, Ajam).
- Autres : recherche libre parmi les références disponibles.
La tradition choisie borne les hypothèses de modulation ; elle ne détermine pas automatiquement l'origine culturelle d'un morceau. Pour les profils tunisiens non calibrés, apprendre une gamme de référence avant de comparer.

## Modulations
La V10 distingue les parcours de maqâms estimés des ajnas locaux. Elle examine les phrases, les modèles et les toniques possibles, exige plusieurs degrés distincts et des indices différenciants, puis affiche un changement possible avec horodatage. Les passages insuffisants restent indéterminés. Un changement n'est pas nécessairement une erreur. La carte, le bilan et l'archive utilisent le même trajet estimé. La mesure de concordance n'est pas une probabilité de certitude. Aucun indice global n'est imposé en cas de modulation estimée. Les séances V9 et V10 ne sont pas comparées comme si elles utilisaient la même méthode.

## Tests
Audio de synthèse original, monophonique, 29,05 s. Deux phrases sur Ré avec modèle Hijaz, puis Bayati à partir de 14,40 s. V9 : 29 notes stables, aucun changement trouvé. V10 : 29 notes stables, 89 % du temps en notes stables, transition estimée à 15,488 s. Cas de contrôle : Hijaz seul, silence, son faible, modulation avec nouvelle tonique. Voir les mesures dans tests/v10-audio-switch-test-result.txt.

Pour reproduire depuis le répertoire du projet (JDK, Python avec numpy et playwright, Chromium Playwright installé, Node facultatif) :
```sh
python tests/generate-v10-fixtures.py
python tests/assemble-v10-preview.py
mkdir -p .build/v10/classes
javac -d .build/v10/classes app/src/main/java/com/dilcan/musicai/{PitchDetector,SpectralEvidence}.java tests/RealAudioFrames.java
for f in fixture same silence weak transposed; do
  java -cp .build/v10/classes RealAudioFrames .build/v10/$f.pcm > .build/v10/$f-frames.csv
done
python tests/v10-audio-switch-test.py
node tests/ui-logic-test.js
node tests/performance-test.js
```
CHROMIUM_PATH peut désigner un exécutable Chromium local. Les tests V10 utilisent les vraies mesures PCM du détecteur Java, puis le code JS de l'application avec un pont Android simulé. Les résultats des versions précédentes restent historiques. Le décodage des fichiers, l'enregistrement et la lecture sur téléphone physique n'ont pas été vérifiés ici. Le modèle reste expérimental, monophonique et ne remplace pas une validation musicologique. L'enregistrement réel de 51 secondes mentionné par l'utilisateur n'a pas été reçu.

APK de test v10.0 : package com.dilcan.musicai, versionCode 10, même certificat de test que V9. Sauvegarder les données importantes avant mise à jour ; ne pas désinstaller V9 inutilement.
