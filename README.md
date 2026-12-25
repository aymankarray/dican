# V12.0 — Référence active synchronisée

## Guide utilisateur et partage

- [Guide d'installation, partage et utilisation](docs/GUIDE-INSTALLATION-UTILISATION.md)
- [English installation and user guide](docs/INSTALLATION-AND-USER-GUIDE.md)
- [APK de test V12](dist/DILCAN-Music-AI-V12.apk)

Voir [la notice V12](docs/NOTICE-V12.md). Les sections précédentes sont historiques.

# V11.0 — Courbes réelles et indices de changement en continu

Voir [la notice V11](docs/NOTICE-V11.md) pour les nouveautés et les tests. Les sections précédentes sont historiques.

# V10.0 - Familles musicales et parcours des maqâms

Voir [la notice V10](docs/NOTICE-V10.md) pour les changements, les tests audio et les limites. Les sections V1 à V9 sont historiques.

# V9.0 - Détection modale prudente

Voir [la notice V9](docs/NOTICE-V9.md) pour les nouvelles règles, les tests réels, la comparaison des séances, les limites et les étapes utilisateur. Les sections V1–V8 ci-dessous décrivent les versions historiques.

# DILCAN Music AI V8.0 — musique orientale et malouf tunisien

Prototype Android monophonique, traitement local, sans transfert audio. Mise à jour V8 signée avec le même certificat de test que v1 lorsque le certificat d'origine est disponible. La signature de test n'est pas une signature de production. L'identifiant Android reste com.dilcan.musicai et versionCode=8 ; l'historique ancien est lu et marqué V1.

## V8 — Carte dynamique et proportions
- Correction du rafraîchissement entre séances lorsque les horodatages reviennent à zéro ; traitement visuel également pendant les fenêtres sans note.
- Carte : tracé cyan des notes effectivement mesurées et des transitions classées, note et jins au curseur, séquence récente, résumé multicritère et proportions. La suggestion de navigation utilise le dernier jins classé si disponible. Les hypothèses restent indicatives.
- Lecture de la carte liée approximativement aux positions renvoyées par le lecteur audio natif si le son a été conservé ; sinon relecture visuelle. Après un jeu libre ou une analyse de fichier lancé en Studio, retour automatique vers la carte.
- Reprise de la dernière archive au lancement. Studio : accès aux prises DILCAN sans passer par Android Recent, lecture et ouverture de leur carte, signal explicite si aucune note stable. Sélecteur audio et option de parcourir tous les fichiers ; un document non audio n'est pas analysable.
- Remplacement de la chronologie dans Bilan par l'anneau des proportions d'ajnas calculées sur les durées stables classées ; durée ambiguë et couverture distinctes. Même indicateur sur Carte.
- Tests navigateur avec pont natif simulé : scénario 70/20/10, 50 notes, parcours et curseur, deux séances successives, restauration des archives au rechargement, import tous fichiers, réécoute synchronisée. Tests de régression et signature vérifiés. Matériel, sélecteur Android et réécoute réelle à tester. Pas de validation scientifique ni d'analyse polyphonique ajoutée.

## V7 — Réécouter son interprétation
Dans Bilan, le lecteur « Réécouter votre jeu » permet de choisir une séance, lire ou mettre en pause la prise d'origine, se déplacer dans le temps et accéder aux passages à vérifier. Les positions de diagnostic sont approximatives, et la lecture audio démarre une seconde avant le passage. Les imports conservent facultativement une copie non réencodée de la source (100 Mio max.), à la demande via la case « Conserver l'audio ». L'analyse elle-même reste limitée aux dix premières minutes ; le fichier original est lisible intégralement si conservé. La prise micro conserve le WAV local si activé, comme en V6. L'historique, la suppression et le lecteur de carte utilisent le même identifiant de séance. Les fichiers déjà analysés sans conservation ne peuvent pas être recréés ; réimporter le fichier d'origine.
Le lecteur natif utilise MediaPlayer. Tests de logique V6 et test d'interface V7 avec pont natif simulé réussis ; APK compilé et signé avec le certificat de test précédent. La réécoute, l'import et la conservation réelle doivent être testés sur Android. Pas de validation musicologique ni de transcription polyphonique ajoutée.

## V6 — Diagnostic contextuel et suivi adaptatif
- Cinq critères pondérés 30/25/20/15/10, repondération des seules mesures disponibles avec indication de couverture. Critères non mesurables non notés.
- Diagnostic par degré et contexte, écarts signés en Hz/cents, occurrences, conformité et stabilité. Le repère du jins estimé peut être utilisé en improvisation ; l'exercice reste évalué par rapport à sa séquence attendue.
- Chronologie et durée des ajnas estimés, hypothèses distinguées des certitudes, graphe conditionnel ; variantes calculées des dernières notes avec écoute synthétique.
- Huit exercices, dont une phrase de correction générée par degré ; coach suggérant le prochain travail à partir des résultats comparables.
- Historique local, courbes de l'indice et de chaque compétence, groupes de comparaison stricts (référentiel, exercice, disponibilité des critères, version et couverture modale). Option de conservation WAV aussi pour les séances libres.
- Image du qanoun fournie par le projet, attribution concept Nahla Samet.
- Tests de régression, tests unitaires du moteur, parcours navigateur synthétique reproduisant 70/20/10 des ajnas ; APK compilé et signature vérifiée.
- Limites : prototype à tester physiquement sur Android et à valider avec des spécialistes. Monophonique, pas de détection musicale ou artistique certaine ni de modèle IA entraîné. Les 11 profils tunisiens non calibrés exigent un référentiel personnel.

Voir `docs/COUVERTURE-V6.md` et les résultats dans `tests/`. Les descriptions des anciennes versions ci-dessous sont historiques.

## Nouveautés V5 — Atlas immersif
- Nouvelle page d’accueil responsive inspirée du concept DILCAN fourni : panneaux d’origine et de performance, constellation interactive des relations documentées ou conditionnelles, anneau des degrés, mini-carte, boussole, lecteur du parcours et jauge issue des mesures, jamais préremplie.
- Affichage français/arabe des commandes et libellés principaux du nouvel atlas ; les anciens écrans restent en français. Les nœuds de jins sont distingués par J (ج).
- Sélection d'une archive locale, relecture visuelle des notes détectées avec position temporelle, lecture séparée de l'audio si l'exercice dispose d'un enregistrement. La relecture visuelle n'est pas synchronisée avec le lecteur audio natif.
- Aucun score de performance par défaut. Les parcours suggérés sont distincts du trajet joué. Le modèle reste indicatif et monophonique.
- L'ensemble des fonctions V4 (exercices, bilans, références, import, historique, statistiques) est conservé. La mise à jour utilise le même package et certificat de test ; sauvegarder les données importantes avant installation.

## Nouveautés précédentes

- 13 profils de tubū‘ tunisiens (Rasd, Sika, Dhil, Iraq, Hsin, Raml el-Maya, Nawa, Isbaayn, Rasd ed-Dhil, Raml, Isbahan, Mazmoum, Maya). **Rasd** dispose d'un modèle de départ inspiré du Rast arabe ; **Sika** dispose d'une approximation pédagogique issue des structures mélodiques documentées, avec possibilité d'un degré alternatif en descente. Les 11 autres profils ne prétendent pas reproduire une échelle historique : ils restent descriptifs jusqu'à l'apprentissage ou la saisie d'une référence. Le choix de tonique initial est modifiable.
- Sept modèles de maqams arabes (Rast, Bayati, Sikah, Hijaz, Nahawand, Kurd, Ajam), avec variantes de certains degrés ; tous les chiffres sont des approximations pédagogiques et non des valeurs universelles.
- Tonique avec 24 possibilités, diapason de La 415–466 Hz, ajustement de tonique et intervalles personnalisables. La référence se calcule sur la note du modèle et son octave, et non sur les demi-tons occidentaux. Un profil appris peut contenir des degrés qui ne coïncident pas avec le tempérament à 24 divisions.
- Apprentissage d'une gamme personnelle : choisir le mode et la tonique, lancer « Apprendre ma gamme », jouer lentement les degrés en montant depuis la tonique (pauses courtes, une note à la fois), terminer. Les degrés stables mesurés sont transposés en écarts relatifs à la première note, avec ajustement de tonique si la note initiale est à moins d'un demi-ton du choix. Cette mesure est un repère de pratique, pas une identification automatique du mode.
- Rapport simple : valeurs en Hz de la note mesurée et du repère, écart relatif en cents, moment du passage, conseils explicites. Les notes proches sont séparées des passages nécessitant une écoute. La catégorie « hors repère » n'est jamais présentée comme une faute avérée.
- Taqsim libre, exercice de justesse, exercice avec tempo. Le rythme libre n'est pas noté. Rythme au BPM : estimation des attaques, pas d'identification automatique des iqa‘at.
- Carte des hauteurs jouées, suggestions de degrés voisins ; pas de détection confirmée de jins ni de modulation. Aucune IA générative entraînée.
- Notes stables seulement (au moins quatre trames après stabilité). La qualité de capture et les ornements rapides peuvent influencer les résultats. Les scores représentent des proportions d'événements stables proches ou compatibles avec le modèle choisi, pas une note artistique.

### Exemple pédagogique

Si un Mi4 est à −39 cents par rapport au Mi naturel occidental, sa fréquence est approximativement 322,3 Hz au diapason La=440. Dans le modèle Rast sur Do, le Mi demi-bémol vaut approximativement 320,2 Hz ; l'écart devient +11 cents, ce qui est « proche du repère ». Les fréquences changent selon l'octave et le diapason. Si le style local emploie d'autres intonations, calibrer le profil avec le professeur.

### Références musicologiques (consultées pour la V2)

- Jared Holton, *On Shared Musical Traditions: The Tunisian–Libyan Maluf Slam Collaborative*, Cambridge University Press (2025) : https://www.cambridge.org/core/journals/traditions-of-music-and-dance/article/on-shared-musical-traditions-the-tunisianlibyan-maluf-slam-collaborative/7564B53434EB0C47D6B7A09B4EE4E2F5. Structures des tubū‘ et ajnās, exemple de la Sika tunisienne.
- Guettat et Yassine, *Le malūf tunisien : origines et mutations*, Revue des traditions musicales n°12 (2018), https://www.ua.edu.lb/Library/Assets/Gallery/AntonineUniversity/rtm-12-2018-guettat-yassine-le-maluf-tunisien.pdf. Table des 13 tubū‘ et limites des transcriptions occidentales.
- *Anthologie du Mâlûf, Nûba al-Sîka*, vol. 5, https://maluf.tn/media/livrets/INEDIT_Sikah.pdf. Structure de la Sika tunisienne et variantes en descente.
- *Anthologie du Mâlûf, Nûba al-‘Irâq*, vol. 4, https://www.maluf.tn/media/livrets/INEDIT_Iraq.pdf. Structure du mode ‘Irâq.
- MaqamWorld, https://www.maqamworld.com/fr/maqam.php et https://www.maqamworld.com/en/jins.php. Groupements mélodiques et variantes. Les tableaux numériques de l'application sont des modèles approximatifs, pas une transcription des sources ni une validation musicologique exhaustive.

## Installation et mise à jour

Télécharger l'APK, ouvrir le fichier avec Android, accepter l'installation de la mise à jour. Pas de désinstallation requise si Android reconnaît le certificat de v1 et le même identifiant de package. L'application utilise une WebView Android récente ; fonctionnement hors connexion, permission microphone uniquement. Le code source peut être compilé dans Android Studio, Android SDK 35, JDK 17+ et Android Gradle Plugin 8.7.3. La clé de signature de test originale ne fait pas partie du ZIP ; créer une clé de production pour une diffusion publique.

## Tests et limites

Tests Java sur fréquences synthétiques et tests JS des profils, des exemples Mi/Si, des calculs de Hz, de l'absence de score sans référence, des modes libres et de la calibration. Vérification statique APK et signature. L'application doit encore être testée avec un appareil Android et de vrais instruments ; elle ne reconnaît pas les accords polyphoniques, les maqams automatiquement ni les rythmes traditionnels. La reconnaissance des hauteurs peut être perturbée par le bruit, les glissandos et les harmoniques. Les références et conseils doivent être validés en situation de pratique par un musicien.

## V3 — Music Maps, exercices et progression

Cette version ajoute une carte musicale avec constellation sombre bleu-or, degrés colorés, trajectoire des notes mesurées et note actuelle, inspirée de la référence visuelle fournie (adaptation mobile originale). Les pistes de jins sont des suggestions, non une reconnaissance automatique des transitions. La carte de parcours permet d'appuyer sur un degré pour consulter sa fréquence indicative. La présentation d'origine reste la propriété de son auteur.

### Parcours utilisateur

1. Dans Studio, configurer instrument, maqam ou ṭab‘, tonique, diapason et profil personnel si nécessaire.
2. Dans Exercices, choisir gamme ascendante, aller-retour, phrase courte, tenue de 3 secondes ou quatre répétitions régulières. Choisir l'octave adaptée à l'instrument. Le modèle sonore est une suite de sons sinusoïdaux calculés à partir des degrés de référence, pas un morceau enregistré. Écouter le modèle avant de lancer le test.
3. Lancer l'exercice, jouer une note à la fois avec des pauses et terminer. L'option « Conserver l’audio » est activée par défaut pour l'exercice et peut être désactivée. L'audio mono PCM 16 bits est écrit en fichier WAV privé, sur l'appareil, jusqu'à dix minutes par séance. Aucun fichier fourni par l'utilisateur n'est inclus dans le projet.
4. Le bilan de l'exercice compare les événements stables aux notes attendues dans l'ordre, avec alignement des notes manquantes, supplémentaires et différentes. Référence et observation sont exprimées dans la même octave, en Hz, plus l'écart en cents. L'exercice de note tenue tient compte de la durée. Le score de réussite = 100 × notes réussies / max(notes attendues, notes stables détectées), avec seuils d'intonation pédagogiques 30 cents (oriental) ou 20 cents (occidental) ; une tentative sans mesure suffisante n'est pas notée. La régularité rythmique reste une mesure approximative séparée.
5. Chaque exercice terminé est conservé comme tentative distincte, y compris en cas de mesures insuffisantes. Une courbe et des écarts en points comparent les essais du même type, avec le même instrument, maqam, profil numérique, tonique, octave et diapason (et BPM pour l'exercice de pulsation). Les anciennes séances V1/V2 sont conservées mais explicitement non comparables à la nouvelle notation. Les données et les fichiers WAV peuvent être supprimés par séance ou en effaçant l'historique complet. Un espace de stockage suffisant est nécessaire.

### Validation V3

Compilation Android, signature de test identique à la V2 (identifiant `com.dilcan.musicai`, versionCode 3), tests DSP synthétiques, vérification du format WAV, tests de logique musicale et d'exercices (80 → 100 % soit +20 points, séparation d'instrument, essai silencieux non noté, statut d'enregistrement audio). L'installation, la collecte/réécoute effective sur matériel Android et la qualité des analyses réelles restent à tester. Une interruption brutale du processus avant finalisation peut rendre une tentative incomplète. Le moteur reste monophonique et heuristique, sans identification automatique fiable des maqams ni analyse artistique globale. Aucune exactitude universelle des intonations n'est revendiquée.

## V4 — Extension du cahier des charges
Voir `docs/ARCHITECTURE-V4.md` pour les six modules, les entités, le schéma SQLite, les algorithmes, les exigences couvertes et les limites. `docs/cahier-des-charges.md` conserve le document reçu. La V4 reprend les fonctionnalités V1–V3 et ajoute graphe modal, navigation, reconnaissance heuristique, import audio Android, détection spectrale expérimentale, statistiques avancées, deux exercices de navigation et progression par période. Le certificat de signature de test est le même que celui de la V3 ; versionCode 4. Voir les tests et les limites avant toute exploitation scientifique ou commerciale.
