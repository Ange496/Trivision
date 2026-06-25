Guide d'installation Bluetooth Classic (ESP32) — TRIVISION

Résumé

Ce projet utilise Expo (app.json présent). `react-native-bluetooth-classic` est un module natif (Bluetooth Classic / SPP) et **nécessite** de préconstruire/ejecter l'app (bare workflow) ou d'utiliser EAS Build.

Étapes recommandées

1) Installer les dépendances

```bash
npm install react-native-bluetooth-classic @react-native-async-storage/async-storage
# si vous utilisez CocoaPods (iOS après prebuild)
npx pod-install ios
```

2) Expo managed → prébuild (ou eject)

- Option A (préférée avec EAS):

```bash
expo prebuild
# puis construire avec EAS
eas build -p ios
eas build -p android
```

- Option B (bare):

```bash
expo eject
# ensuite ouvrir les projets natifs
npx pod-install ios
npx react-native run-android
npx react-native run-ios
```

3) Permissions (native)

- Android (si projet natif) — vérifier `android/app/src/main/AndroidManifest.xml` et ajouter si absent :

```xml
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

- iOS (Info.plist) — ajouter les clés :

```
NSBluetoothAlwaysUsageDescription
NSBluetoothPeripheralUsageDescription
NSLocationWhenInUseUsageDescription
```

Note: `app.json` contient désormais `ios.infoPlist` et `android.permissions` pour Expo, mais si vous prébuild/ejectez, vérifiez les fichiers natifs.

4) Paire l'ESP32

- Sur l'appareil mobile, dans Paramètres → Bluetooth, pairez le périphérique ESP32 (le firmware ESP32 doit exposer SPP via un nom, ex: "ESP32-TRI").

5) Tester depuis l'app

- Lancer l'app sur l'appareil réel (non émulateur pour Bluetooth Classic).
- Ouvrir l'écran `Bluetooth` dans l'application, lancer le scan, puis sélectionner le périphérique apparié et connecter.

Remarques techniques

- `react-native-bluetooth-classic` ne fonctionne pas sur iOS simulators; testar sur iPhone réel.
- iOS support Bluetooth Classic SPP est limité; certains modules natifs peuvent ne pas fonctionner. Bluetooth Classic est plus simple sur Android. Si vous avez besoin d'iOS, préférez BLE ou utilisez une solution serveur.
- Si vous utilisez Expo Managed, la meilleure voie est `expo prebuild` + EAS Build.

Si tu veux, je peux :
- Préparer un patch pour `AndroidManifest.xml` et `Info.plist` (nécessite dossier `android/` ou `ios/` présent), ou
- Ajouter la logique de reconnexion/gestion d'erreurs dans `utils/BluetoothContext.js`.
