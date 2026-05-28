# 🤖 Robot Trieur App — React Native + Expo

Application mobile Android de contrôle et supervision du robot trieur d'objets.
**Auteur :** ADJE ADJE Ange Emmanuel Stéphane — Licence MIAGE 2025-2026

---

## 📱 Fonctionnalités

| Écran | Description |
|-------|-------------|
| **Accueil** | Tableau de bord : statut, statistiques, compartiments, tris récents |
| **Bluetooth** | Scan, connexion à l'ESP32, informations de connexion |
| **Contrôle** | Capteurs RGB en temps réel, compartiments, commandes, journal |
| **Historique** | Liste filtrée des tris, statistiques par couleur |

---

## ⚙️ Installation

### Prérequis
- Node.js v18+
- npm ou yarn
- Expo Go sur votre smartphone Android

### Étapes

```bash
# 1. Décompresser l'archive et entrer dans le dossier
cd RobotTrieurApp

# 2. Installer les dépendances
npm install

# 3. Lancer l'application
npx expo start

# 4. Scanner le QR code avec Expo Go (Android)
```

---

## 🔵 Connexion Bluetooth

1. Alimenter le robot (ESP32 allumé)
2. Sur Android : Paramètres → Bluetooth → rechercher **RobotTrieur**
3. PIN si demandé : **1234**
4. Dans l'app : écran **Bluetooth** → **SCANNER** → sélectionner **RobotTrieur**

---

## 📡 Protocole de communication (ESP32 ↔ App)

| Commande envoyée | Action |
|-----------------|--------|
| `START\n` | Démarrer un cycle de tri |
| `STOP\n`  | Arrêter le robot |
| `RESET\n` | Remettre les compteurs à zéro |
| `MODE:COULEUR\n` | Passer en mode tri par couleur |
| `MODE:FORME\n`   | Passer en mode tri par forme |

| Réponse reçue | Signification |
|--------------|---------------|
| `OK:ROUGE:CARRE`     | Objet rouge, forme carré, tri réussi |
| `OK:VERT:RECTANGLE`  | Objet vert, forme rectangle |
| `OK:BLEU:CERCLE`     | Objet bleu, forme cercle |
| `ERR:INCONNU`        | Objet non reconnu |

---

## 🗂️ Structure du projet

```
RobotTrieurApp/
├── App.js                          # Point d'entrée, navigation
├── app.json                        # Configuration Expo
├── package.json                    # Dépendances
├── utils/
│   ├── BluetoothContext.js         # État global + logique Bluetooth
│   └── theme.js                    # Couleurs, espacements, utilitaires
└── screens/
    ├── HomeScreen.js               # Tableau de bord
    ├── BluetoothScreen.js          # Connexion Bluetooth
    ├── ControlScreen.js            # Contrôle robot
    └── HistoryScreen.js            # Historique des tris
```

---

## 🔧 Passage en production (vrai Bluetooth)

Dans `utils/BluetoothContext.js`, décommenter les lignes marquées `// PROD:` :

```js
import RNBluetoothClassic from 'react-native-bluetooth-classic';

// Dans startScan() :
const bonded = await RNBluetoothClassic.getBondedDevices();
setPairedDevices(bonded);

// Dans connectDevice() :
deviceRef.current = await RNBluetoothClassic.connectToDevice(device.id);
deviceRef.current.onDataReceived(handleIncomingData);

// Dans sendCommand() :
await deviceRef.current.write(cmd + '\n');
return (await deviceRef.current.read())?.trim();
```

Et commenter les blocs `// SIMULATION` correspondants.

---

## 📦 Dépendances principales

| Package | Version | Rôle |
|---------|---------|------|
| expo | ~51.0.0 | Framework mobile |
| react-native | 0.74.5 | Base |
| @react-navigation/native | ^6.1.17 | Navigation |
| @react-navigation/bottom-tabs | ^6.5.20 | Onglets |
| react-native-bluetooth-classic | ^1.73.0 | Bluetooth |
| @react-native-async-storage/async-storage | 1.23.1 | Persistance |
| react-native-svg | 15.2.0 | Icônes SVG |
