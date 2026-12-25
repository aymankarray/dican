# DILCAN Music AI V12 - Guide d'installation, partage et utilisation

## 1. A propos du paquet

- Application : DILCAN Music AI
- Version : 12.0
- Identifiant Android : `com.dilcan.musicai`
- Niveau SDK : Android 6.0 minimum (API 23), Android 14 cible (API 34)
- Paquet : application Android locale
- Traitement : microphone, fichiers audio et historique sur l'appareil
- Internet : aucune connexion requise pour les fonctions principales

Le paquet distribue est signé avec un certificat de test. Il convient aux essais, démonstrations et mises à jour internes. Il ne doit pas être présenté comme une application certifiée pour la distribution publique.

## 2. Installer l'application sur un telephone Android

### Methode recommandee : depuis un fichier partage

1. Copier le fichier `DILCAN-Music-AI-V12.apk` dans le telephone par cable USB, Bluetooth, e-mail ou stockage cloud.
2. Ouvrir le gestionnaire de fichiers Android.
3. Appuyer sur `DILCAN-Music-AI-V12.apk`.
4. Autoriser temporairement l'installation depuis cette source si Android le demande.
5. Appuyer sur `Installer`.
6. Ouvrir `DILCAN Music AI`.

Sur certaines marques, les autorisations se trouvent dans :

- `Parametres`
- `Applications`
- `Acces special`
- `Installer des applications inconnues`

Autoriser uniquement l'application de partage qui installe l'APK, puis retirer l'autorisation apres installation.

### Mise a jour de l'application

- Installer le nouvel APK sans desinstaller l'ancien lorsque Android propose une mise a jour.
- Garder le meme identifiant d'application et la meme signature pour que l'installation soit reconnue comme une mise a jour.
- Sauvegarder les enregistrements importants avant une mise a jour importante.
- Ne pas desinstaller l'application si les donnees locales doivent etre conservees.

### Installation sur un ordinateur avec Android

Pour un telephone en mode developpement :

```powershell
adb install -r DILCAN-Music-AI-V12.apk
```

Pour lancer l'application :

```powershell
adb shell monkey -p com.dilcan.musicai -c android.intent.category.LAUNCHER 1
```

### Installation sur Android emulator

1. Demarrer un telephone virtuel Android API 23 ou superieure.
2. Glisser-deposer l'APK dans la fenetre de l'emulateur.
3. Accepter l'installation.
4. Ouvrir DILCAN depuis la liste des applications.

Le son du micro de l'hote peut etre acheminé vers l'emulateur uniquement si cette option est disponible dans les parametres de l'emulateur Windows.

## 3. Premiere utilisation

1. Ouvrir DILCAN.
2. Autoriser le microphone lorsque l'application le demande.
3. Ouvrir l'ecran `Carte`.
4. Verifier que l'instrument, la tradition, le mode et la tonique sont corrects.
5. Appuyer sur `Ecouter`.
6. Jouer une note claire a la fois, puis une phrase courte.
7. Appuyer sur `Arreter` pour terminer la mesure.
8. Appuyer sur `Bilan detaille` pour consulter les resultats.

## 4. Parametres de reference

Dans `Studio`, les principaux parametres sont :

- Instrument
- Type de seance
- Tradition musicale : Orient, Tunisie ou autre
- Ṭab‘ / maqâm
- Tonique
- Tempo
- Diapason La
- Intervalles personnels

Les profils numeriques sont des approximations pedagogiques. Ils ne remplacent pas une validation musicologique ou l'écoute d'un musicien.

### 7 maqams orientaux disponibles

- Rast
- Bayati
- Sikah
- Hijaz
- Nahawand
- Kurd
- Ajam

### Profils tunisiens disponibles

- Rasd tunisien : modele approximatif inspire du Rast arabe
- Sika tunisien : modele pedagogique approximatif
- 11 autres tubū‘ : Dhil, Iraq, Hsin, Raml el-Maya, Nawa, Isbaayn, Rasd ed-Dhil, Raml, Isbahan, Mazmoum et Maya

Pour les 11 profils sans calibration, aucune transition modale automatique n'est inventee. Utiliser `Apprendre ma gamme` ou saisir les intervalles personnels dans la reference du Studio.

## 5. Ecouter en direct

1. Choisir `Ecouter`.
2. Autoriser le microphone.
3. Jouer proche du micro.
4. Utiliser une prise seule ou peu accompagnee.
5. Eviter les bords de table, bruit, reverberation excessive et polyphonie.
6. Attendre que le mouvement de hauteur s'affiche.
7. Arrêter la prise apres la phrase finale.

La courbe conserve les moments de hauteur lisible. Les silences, bruits et passages complexes peuvent apparaitre comme zones non classees.

## 6. Detecter un changement de maqâm

1. Jouer clairement le premier maqam.
2. Maintenir plusieurs secondes les degres caracteristiques.
3. Effectuer le changement musical.
4. Maintenir plusieurs secondes les degres du second maqam.
5. Terminer l'enregistrement.

Dans la carte, les informations sont separees :

- `Bleu / Audio mesure` : hauteurs reellement detectees
- `Jaune / Echange estime` : changement possible entre deux maqams

Les onglets permettent d'afficher chaque ecran independamment.

Un changement estime n'est pas une certification. Il doit etre confirme a l'ecoute ou par un musicien.

## 7. Importer un fichier audio

1. Ouvrir `Studio`.
2. Appuyer sur `Analyser un fichier` ou `Parcourir tous les fichiers`.
3. Selectionner MP3, M4A, WAV ou un format pris en charge par Android.
4. Attendre la fin de l'analyse locale.
5. Consulter automatiquement la `Carte`.

Formats disponibles selon les decodeurs Android du telephone. Le moteur limite l'analyse a 10 minutes.

## 8. Comprendre les ecrans

### Carte

- Noeuds or, cyan, gris et violet : reference, parcours, relations ou suggestions
- Trait cyan/bleu : hauteur mesuree
- Trait jaune/orange : changement modal estime
- Point orange : hauteur ou indice incertain
- Courbe du bas : chronologie des hauteurs

### Bilan

- Note jouee et frequence
- Repere choisi
- Ecarts en Hz ou cents
- Duree couverte
- Trames complexes
- Changements d'ajnas estimes
- Changements de maqams possibles
- Recommandations

### Exercices

- Gamme ascendante
- Aller-retour
- Phrase courte
- Note tenue
- Tempo
- Progression historique

### Historique

- Liste des seances
- Reecoute de l'audio conserve
- Selection d'une ancienne seance
- Suppression d'une seance
- Utilisation explicite de la reference d'une ancienne seance

## 9. Personnaliser une gamme

Dans `Studio`, ouvrir `Personnaliser / apprendre mon intonation`.

Deux options sont disponibles :

1. **Apprentissage automatique**
   - Choisir le tab‘ ou maqâm.
   - Jouer lentement les degres depuis la tonique.
   - Faire une courte pause entre les notes.
   - Terminer avec la tonique.

2. **Saisie manuelle**
   - Entrer les intervalles en cents.
   - Premier nombre : `0`.
   - Exemple : `0, 200, 350, 500, 700, 900, 1050`.
   - Ajuster la tonique entre -100 et +100 cents si necessaire.

Le profil personnel sert de repere pratique. Il ne transforme pas l'application en reconnaissance scientifique certifiee.

## 10. Audio conserve

Cocher `Conserver l'audio` avant une seance libre ou un import pour :

- garder la prise WAV sur le telephone
- reecouter l'enregistrement
- revisiter les passages
- ouvrir l'analyse de l'ancienne seance

Les fichiers sont prives dans l'application. Ils ne sont pas synchronises dans le nuage.

Supprimer une prise depuis `Historique`. Android peut demander confirmation pour l'effacement.

## 11. Conditions pour une bonne detection

- Une seule voix ou instrument principal
- Pas d'accord en continu
- Microphone proche
- Niveau sonore stable
- Notes tenues suffisamment longtemps
- Peu de reverberation
- Peu de bruit ambiant
- Phrase claire avant et apres chaque changement
- Tonic et diapason ajustés

Eviter :

- voix avec accompagnement important
- orchestre complet
- accords au piano
- glissandos permanents
- sons trop rapides
- microphones distants
- signal numeriquement faible

## 12. Limites fonctionnelles

DILCAN est un prototype de recherche et d'assistance musicale :

- aucune analyse polyphonique complete
- aucune identification definitive d'un maqâm
- aucune reconnaissance certaine d'un iqa‘ ou rythme traditionnel
- aucune prononciation universelle des quarts de ton
- aucun score artistique global
- les rasd/sika tunisiens sont indicatifs
- les 11 autres tubū‘ exigent une calibration personnelle
- les 42 transitions orientales ont ete verifiees sur des donnees simulees
- les prises reelles doivent etre validees sur chaque instrument

## 13. Partager l'APK

Le fichier partageable se trouve dans :

```text
dist/DILCAN-Music-AI-V12.apk
```

Lors du partage :

1. Envoyer l'APK avec son nom complet.
2. Indiquer que le paquet est une version de test.
3. Fournir cette notice d'installation.
4. Ne pas transmettre de certificats, signatures, clefs ou dossiers Android personnels.
5. Ne pas redistribuer dans un magasin public avec le certificat de test.

### Verification de l'APK

Sous Windows avec Android SDK :

```powershell
apksigner verify --verbose dist\DILCAN-Music-AI-V12.apk
aapt dump badging dist\DILCAN-Music-AI-V12.apk
```

Empreinte SHA-256 :

```powershell
Get-FileHash dist\DILCAN-Music-AI-V12.apk -Algorithm SHA256
```

Empreinte du paquet actuellement fourni :

```text
E1C0454893833BEDEF01062F885165F9871D7C884AA873B2456CF3075F152329
```

## 14. Compiler depuis les sources

Prérequis :

- Windows
- JDK 17
- Android SDK 35
- Android Gradle Plugin 8.7.3
- Gradle 8.9

Compilation :

```powershell
$env:JAVA_HOME="C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot"
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
.\gradlew.bat assembleDebug
```

Si Gradle Wrapper n'est pas disponible localement, utiliser une distribution Gradle compatible.

## 15. Depannage

### Aucun son detecte

- Autoriser le microphone
- Verifier le niveau du micro Android
- Verifier les permissions de l'application
- Rapprocher l'instrument
- Jouer une note tenue

### Application bloquees sur le selecteur

- Redemarrer l'application
- Verifier que l'espace de stockage est disponible
- Lire une nouvelle prise sans anciennes archives

### Aucun changement detecte

- Maintenir chaque maqâm plus longtemps
- Tenir les degres caracteristiques
- Eviter le bruit
- Ne pas attendre une detection sur un glissando tres rapide
- Verifier que le mode choisi correspond a la musique jouee

### Mise a jour refusee

- Autoriser le paquet depuis la source d'installation
- Verifier que les deux APK utilisent le meme `applicationId`
- Ne pas desinstaller si la signature est differente
- Installer une version contenant le meme certificat de test

