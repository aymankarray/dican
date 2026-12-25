# DILCAN Music AI V12 - Installation, APK Sharing, and User Guide

## 1. About this package

- App: DILCAN Music AI
- Version: 12.0
- Android application ID: `com.dilcan.musicai`
- Minimum Android version: Android 6.0 (API 23)
- Target Android version: Android 14 (API 34)
- Processing: microphone, audio files, and history are handled on the device
- Internet: not required for the main features

This APK is signed with a test certificate. It is intended for testing, demonstrations, and internal updates. It is not a production-certified release for public distribution.

## 2. Install on an Android phone

### Recommended method: install from a shared APK

1. Copy `DILCAN-Music-AI-V12.apk` to your phone using USB, Bluetooth, email, or cloud storage.
2. Open Android's file manager.
3. Tap `DILCAN-Music-AI-V12.apk`.
4. If Android asks, temporarily allow installation from this source.
5. Tap `Install`.
6. Open `DILCAN Music AI`.

Depending on the phone manufacturer, the setting may be under:

- `Settings`
- `Apps`
- `Special app access`
- `Install unknown apps`

Allow installation only for the app you are using to open the APK. Disable that permission again after installation if you do not need it.

### Updating the app

- When Android offers an update, install the new APK without uninstalling the current version.
- Android recognizes an update only when the application ID and signing certificate match.
- Back up important recordings before a major update.
- Do not uninstall the app if you need to keep its local data.

### Install using ADB

For a phone with developer options and USB debugging enabled:

```powershell
adb install -r DILCAN-Music-AI-V12.apk
```

To launch the app:

```powershell
adb shell monkey -p com.dilcan.musicai -c android.intent.category.LAUNCHER 1
```

### Install on an Android emulator

1. Start a virtual Android phone running API 23 or later.
2. Drag the APK into the emulator window.
3. Accept the installation.
4. Open DILCAN from the app list.

The computer's microphone can be routed to the emulator only if the emulator provides that option in its settings.

## 3. First use

1. Open DILCAN.
2. Grant microphone access when prompted.
3. Open the `Map` screen.
4. Check that the instrument, musical tradition, mode, and tonic are correct.
5. Tap `Listen`.
6. Play one clear note at a time, followed by a short phrase.
7. Tap `Stop` to finish the recording.
8. Tap `Detailed report` to review the results.

## 4. Musical reference settings

In `Studio`, you can set:

- Instrument
- Session type
- Musical tradition: Eastern, Tunisian, or other
- Ṭab‘ / maqam
- Tonic
- Tempo
- A4 reference frequency
- Personal intervals

Numerical profiles are educational approximations. They are not a substitute for musicological validation or review by a musician.

### Seven Eastern maqams

- Rast
- Bayati
- Sikah
- Hijaz
- Nahawand
- Kurd
- Ajam

### Tunisian profiles

- Tunisian Rasd: an approximate starting model inspired by Arabic Rast
- Tunisian Sika: an approximate educational model
- Eleven other tubū‘: Dhil, Iraq, Hsin, Raml el-Maya, Nawa, Isbaayn, Rasd ed-Dhil, Raml, Isbahan, Mazmoum, and Maya

The eleven uncalibrated profiles do not produce automatic modal-transition estimates. Use `Learn my scale` or enter personal intervals in Studio to create a reference.

## 5. Live listening

1. Tap `Listen`.
2. Grant microphone permission.
3. Play close to the microphone.
4. Use a solo instrument or a lightly accompanied source.
5. Avoid table vibrations, noise, excessive reverberation, and polyphony.
6. Wait for the pitch trace to appear.
7. Stop after the final phrase.

The trace preserves moments where a readable pitch was detected. Silence, noise, or complex passages may appear as unclassified areas.

## 6. Checking for a maqam change

1. Play the first maqam clearly.
2. Hold its characteristic degrees for several seconds.
3. Make the musical change.
4. Hold characteristic degrees of the second maqam for several seconds.
5. Stop the recording.

The map separates the two kinds of information:

- `Blue / Measured audio`: pitches actually detected
- `Yellow / Estimated change`: a possible transition between maqams

Use the tabs to view each screen independently.

An estimated change is not a definitive identification. Confirm it by listening or with a musician.

## 7. Import an audio file

1. Open `Studio`.
2. Tap `Analyze a file` or `Browse all files`.
3. Select an MP3, M4A, WAV, or another format supported by Android.
4. Wait for local analysis to finish.
5. Review the result on the `Map` screen.

Available formats depend on the Android decoders on the phone. Analysis is limited to ten minutes per recording.

## 8. Understanding the screens

### Map

- Gold, cyan, gray, and purple nodes: reference, path, relationships, or suggestions
- Cyan/blue line: measured pitch
- Yellow/orange line: estimated modal change
- Orange point: uncertain pitch or clue
- Lower chart: pitch timeline

### Report

- Played note and frequency
- Selected reference
- Difference in Hz or cents
- Duration covered
- Complex audio frames
- Estimated jins changes
- Possible maqam changes
- Recommendations

### Exercises

- Ascending scale
- Up and down
- Short phrase
- Held note
- Tempo exercise
- Historical progress

### History

- List of sessions
- Replay retained audio
- Select a previous session
- Delete a session
- Explicitly reuse a previous session's reference

## 9. Create a personal scale

In `Studio`, open `Customize / learn my intonation`.

Two options are available:

1. **Learn a scale**
   - Choose a ṭab‘ or maqam.
   - Play the degrees slowly, starting from the tonic.
   - Leave a short pause between notes.
   - Finish on the tonic.

2. **Enter intervals manually**
   - Enter the intervals in cents.
   - The first value must be `0`.
   - Example: `0, 200, 350, 500, 700, 900, 1050`.
   - Adjust the tonic by -100 to +100 cents if needed.

A personal profile is a practical reference. It does not make the app a scientifically certified recognition system.

## 10. Retaining audio

Enable `Keep audio` before a free-play session or file import to:

- keep the recording as a WAV on the phone
- replay it
- revisit passages
- reopen the analysis for that session

Files are private to the app and are not synchronized to the cloud.

Delete a recording from `History`. Android may ask you to confirm deletion.

## 11. Tips for better detection

- Use one main voice or instrument
- Avoid continuous chords
- Keep the microphone close
- Maintain a steady audio level
- Hold notes long enough
- Minimize reverberation
- Reduce background noise
- Play a clear phrase before and after a change
- Check the selected tonic and reference pitch

Avoid:

- vocals with loud accompaniment
- full orchestras
- piano chords
- continuous glissando
- very fast notes
- distant microphones
- very low-level audio

## 12. Functional limitations

DILCAN is a research and musical-practice prototype:

- no complete polyphonic analysis
- no definitive maqam identification
- no reliable identification of an iqa‘ or traditional rhythm
- no universal interpretation of quarter tones
- no overall artistic score
- Tunisian Rasd and Sika profiles are indicative
- the other eleven tubū‘ require personal calibration
- the 42 Eastern transitions were checked using simulated data
- real recordings still need validation for each instrument

## 13. Share the APK

The shareable APK is located at:

```text
dist/DILCAN-Music-AI-V12.apk
```

When sharing it:

1. Send the APK with its full filename.
2. Tell recipients that this is a test build.
3. Include this installation guide.
4. Do not share certificates, signing keys, or personal Android folders.
5. Do not publish it in a public app store with the test certificate.

### Verify the APK

On Windows with Android SDK build tools installed:

```powershell
apksigner verify --verbose dist\DILCAN-Music-AI-V12.apk
aapt dump badging dist\DILCAN-Music-AI-V12.apk
```

To calculate its SHA-256 fingerprint:

```powershell
Get-FileHash dist\DILCAN-Music-AI-V12.apk -Algorithm SHA256
```

Fingerprint of the APK currently provided:

```text
E1C0454893833BEDEF01062F885165F9871D7C884AA873B2456CF3075F152329
```

## 14. Build from source

Requirements:

- Windows
- JDK 17
- Android SDK 35
- Android Gradle Plugin 8.7.3
- Gradle 8.9

Build command:

```powershell
$env:JAVA_HOME="C:\Path\To\JDK-17"
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
.\gradlew.bat assembleDebug
```

If the Gradle wrapper is not present in your source checkout, use a compatible Gradle 8.9 installation.

## 15. Troubleshooting

### No sound is detected

- Grant microphone permission.
- Check the Android microphone level.
- Verify the app's permissions.
- Move closer to the instrument.
- Hold a note steadily.

### The app appears stuck at the file picker

- Restart the app.
- Check available storage.
- Try a new recording without restoring old archives.

### No change is detected

- Hold each maqam longer.
- Emphasize characteristic degrees.
- Reduce background noise.
- Do not expect reliable detection from a very fast glissando.
- Check that the selected mode matches the music being played.

### The update is rejected

- Allow installation from the source app.
- Confirm both APKs use the same `applicationId`.
- Do not uninstall if the signing certificates differ.
- Install an APK signed with the same test certificate.
