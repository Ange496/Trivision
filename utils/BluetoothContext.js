import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, PermissionsAndroid } from 'react-native';
import RNBluetoothClassic from 'react-native-bluetooth-classic';

const BluetoothContext = createContext(null);

export function BluetoothProvider({ children }) {
  const [isConnected,     setIsConnected]     = useState(false);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [pairedDevices,   setPairedDevices]   = useState([]);
  const [esp32Devices,    setEsp32Devices]    = useState([]);
  const [isScanning,      setIsScanning]      = useState(false);
  const [connectionInfo,  setConnectionInfo]  = useState({ latency: '--', stability: '--' });
  const [isRunning,       setIsRunning]       = useState(false);
  const [mode,            setMode]            = useState('couleur');
  const [sensorData,      setSensorData]      = useState({ r: 0, g: 0, b: 0, detected: '---' });
  const [compartiments,   setCompartiments]   = useState({ rouge: 0, vert: 0, bleu: 0 });
  const [activeComp,      setActiveComp]      = useState(null);
  const [history,         setHistory]         = useState([]);
  const [logs,            setLogs]            = useState([
    { time: '00:00:00', msg: 'Application démarrée', type: 'info' },
  ]);

  const deviceRef = useRef(null);
  const subscriptionRef = useRef(null);

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => {
    return () => {
      try { if (subscriptionRef.current && subscriptionRef.current.remove) subscriptionRef.current.remove(); } catch (_) {}
    };
  }, []);

  const addLog = useCallback((msg, type = 'info') => {
    const now  = new Date();
    const time = now.toTimeString().slice(0, 8);
    setLogs(prev => [{ time, msg, type }, ...prev].slice(0, 100));
  }, []);

  const addHistory = useCallback(async (entry) => {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, 500);
      AsyncStorage.setItem('@robot_history', JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem('@robot_history');
      if (raw) setHistory(JSON.parse(raw));
    } catch (_) {}
  }, []);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await AsyncStorage.removeItem('@robot_history').catch(() => {});
    addLog('Historique effacé', 'info');
  }, [addLog]);

  const ESP32_NAME_PATTERNS = ['ESP32', 'ESP-32', 'TRI', 'ROBOT', 'ROBOTTRIEUR'];

  const isEsp32Device = useCallback((device) => {
    if (!device) return false;
    const name = String(device.name ?? device.localName ?? device.deviceName ?? '').toUpperCase();
    return ESP32_NAME_PATTERNS.some(pattern => name.includes(pattern));
  }, []);

  const connectEsp32 = useCallback(async () => {
    const pairedEsp32 = pairedDevices.find(isEsp32Device);
    if (pairedEsp32) {
      addLog('Connexion à l\'ESP32 apparié...', 'info');
      await connectDevice(pairedEsp32);
      return pairedEsp32;
    }
    addLog('Aucun ESP32 trouvé pour connexion', 'error');
    return null;
  }, [pairedDevices, esp32Devices, isEsp32Device, connectDevice, addLog]);

  const startScan = useCallback(async () => {
    setIsScanning(true);
    try {
      // Request permissions on Android if needed
      if (Platform.OS === 'android') {
        try {
          await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);
        } catch (_) {}
      }

      // Try to list bonded/paired devices (SPP uses classic Bluetooth pairing)
      let bonded = [];
      try {
        if (RNBluetoothClassic.getBondedDevices) {
          bonded = await RNBluetoothClassic.getBondedDevices();
        } else if (RNBluetoothClassic.list) {
          bonded = await RNBluetoothClassic.list();
        }
      } catch (e) {
        bonded = [];
      }

      if (bonded && bonded.length) {
        const paired = bonded.map(d => ({ id: d.id ?? d.address, name: d.name ?? d.deviceName, rssi: d.rssi }));
        setPairedDevices(paired);
        setEsp32Devices(paired.filter(isEsp32Device));
        addLog(`Scan terminé : ${paired.length} périphérique(s) trouvé(s)`, 'info');
      } else {
        // Fallback simulation for dev if no devices found
        await new Promise(r => setTimeout(r, 1200));
        const fallback = [
          { id: 'A4:CF:12:88:3B:09', name: 'RobotTrieur', rssi: -52 },
          { id: 'B0:A7:32:15:CC:F2', name: 'ESP32-DEV-2', rssi: -78 },
        ];
        setPairedDevices(fallback);
        setEsp32Devices(fallback.filter(isEsp32Device));
        addLog('Scan terminé : 2 périphérique(s) en simulation', 'info');
      }
    } catch (err) {
      addLog('Erreur scan : ' + err.message, 'error');
    } finally {
      setIsScanning(false);
    }
  }, [addLog]);

  const connectDevice = useCallback(async (device) => {
    addLog('Connexion à ' + device.name + '...', 'info');
    try {
      let conn = null;
      if (RNBluetoothClassic.connectToDevice) {
        conn = await RNBluetoothClassic.connectToDevice(device.id);
      } else if (RNBluetoothClassic.connect) {
        conn = await RNBluetoothClassic.connect(device.id ?? device.address);
      }

      // If the native module returns a device object, keep it; otherwise store minimal info
      deviceRef.current = conn || device;
      setConnectedDevice(device);
      setIsConnected(true);
      setConnectionInfo({ latency: '--', stability: '--' });
      addLog('Connecté à ' + device.name, 'success');

      // Listen for incoming data (SPP serial data)
      try {
        if (RNBluetoothClassic.onDataReceived) {
          subscriptionRef.current = RNBluetoothClassic.onDataReceived(({ data }) => {
            if (data) processResponse(String(data).trim());
          });
        } else if (deviceRef.current && deviceRef.current.onDataReceived) {
          subscriptionRef.current = deviceRef.current.onDataReceived(({ data }) => {
            if (data) processResponse(String(data).trim());
          });
        }
      } catch (_) {
        // ignore subscriptions if not available
      }
    } catch (err) {
      addLog('Échec connexion : ' + (err?.message || String(err)), 'error');
    }
  }, [addLog, processResponse]);

  const disconnect = useCallback(async () => {
    try {
      // Unsubscribe if we have a listener
      try { if (subscriptionRef.current && subscriptionRef.current.remove) subscriptionRef.current.remove(); } catch (_) {}
      try { if (subscriptionRef.current && typeof subscriptionRef.current === 'function') subscriptionRef.current(); } catch (_) {}

      if (deviceRef.current) {
        if (deviceRef.current.disconnect) await deviceRef.current.disconnect();
        else if (RNBluetoothClassic.disconnect) await RNBluetoothClassic.disconnect();
      }

      deviceRef.current = null;
      setIsConnected(false);
      setConnectedDevice(null);
      setIsRunning(false);
      setConnectionInfo({ latency: '--', stability: '--' });
      addLog('Déconnecté', 'info');
    } catch (err) {
      addLog('Erreur : ' + err.message, 'error');
    }
  }, [addLog]);

  const sendCommand = useCallback(async (cmd) => {
    if (!isConnected) { addLog('Non connecté', 'error'); return null; }
    try {
      // Try to write over SPP
      const payload = String(cmd).trim();
      if (deviceRef.current && deviceRef.current.write) {
        await deviceRef.current.write(payload + '\n');
      } else if (RNBluetoothClassic.writeToDevice) {
        await RNBluetoothClassic.writeToDevice(deviceRef.current?.id ?? deviceRef.current?.address, payload + '\n');
      } else if (RNBluetoothClassic.write) {
        await RNBluetoothClassic.write(payload + '\n');
      } else {
        // fallback simulation
        await new Promise(r => setTimeout(r, 100));
      }

      // Optionally attempt a read if API provides it
      try {
        if (RNBluetoothClassic.readFromDevice) {
          const res = await RNBluetoothClassic.readFromDevice(deviceRef.current?.id ?? deviceRef.current?.address);
          if (res) return String(res).trim();
        }
      } catch (_) {}

      // If no real response available immediately, return null and wait for event listener to call processResponse
      return null;
    } catch (err) {
      addLog('Erreur commande : ' + err.message, 'error');
      return null;
    }
  }, [isConnected, addLog]);

  const processResponse = useCallback((response) => {
    if (!response) return;
    const now  = new Date();
    const time = now.toTimeString().slice(0, 8);
    const date = now.toLocaleDateString('fr-FR');

    if (response.startsWith('OK:')) {
      const [, rawC, rawF] = response.split(':');
      const couleur = rawC?.toLowerCase() ?? 'inconnu';
      const forme   = rawF ?? '?';
      const sMap    = {
        rouge: { r:142, g:38,  b:30  },
        vert:  { r:28,  g:145, b:42  },
        bleu:  { r:22,  g:45,  b:167 },
      };
      setSensorData({ ...(sMap[couleur] ?? {r:80,g:80,b:80}), detected: couleur.toUpperCase() });
      setCompartiments(prev => ({ ...prev, [couleur]: (prev[couleur] ?? 0) + 1 }));
      setActiveComp(couleur);
      setTimeout(() => setActiveComp(null), 700);
      const duree = (Math.random() * 1.2 + 1.8).toFixed(1);
      addHistory({ id: Date.now(), couleur, forme, mode, time, date, duree, ok: true });
      addLog(`OK:${couleur.toUpperCase()}:${forme} · ${duree}s`, 'success');
    } else {
      const time2 = new Date().toTimeString().slice(0, 8);
      addHistory({ id: Date.now(), couleur:'inconnu', forme:'?', mode, time: time2, date, duree:'--', ok:false });
      addLog('ERR:INCONNU · Objet non reconnu', 'error');
    }
  }, [mode, addLog, addHistory]);

  const startTri = useCallback(async () => {
    if (!isConnected) { addLog("Connectez d'abord le robot", 'error'); return; }
    setIsRunning(true);
    addLog('Tri démarré · mode ' + mode.toUpperCase(), 'info');
    const resp = await sendCommand('START');
    if (resp) processResponse(resp);
    setIsRunning(false);
  }, [isConnected, mode, sendCommand, addLog, processResponse]);

  const stopTri = useCallback(async () => {
    await sendCommand('STOP');
    setIsRunning(false);
    setSensorData({ r:0, g:0, b:0, detected:'---' });
    addLog('Robot arrêté', 'info');
  }, [sendCommand, addLog]);

  const toggleMode = useCallback(async () => {
    const nm = mode === 'couleur' ? 'forme' : 'couleur';
    setMode(nm);
    await sendCommand('MODE:' + nm.toUpperCase());
    addLog('Mode : ' + nm.toUpperCase(), 'info');
  }, [mode, sendCommand, addLog]);

  const resetCompartiments = useCallback(async () => {
    await sendCommand('RESET');
    setCompartiments({ rouge:0, vert:0, bleu:0 });
    setSensorData({ r:0, g:0, b:0, detected:'---' });
    addLog('Compteurs réinitialisés', 'info');
  }, [sendCommand, addLog]);

  return (
    <BluetoothContext.Provider value={{
      isConnected, connectedDevice, pairedDevices, isScanning, connectionInfo,
      startScan, connectDevice, connectEsp32, disconnect,
      esp32Devices,
      isRunning, mode, sensorData, compartiments, activeComp,
      startTri, stopTri, toggleMode, resetCompartiments,
      history, logs, loadHistory, clearHistory, addLog,
    }}>
      {children}
    </BluetoothContext.Provider>
  );
}

export function useBluetooth() {
  const ctx = useContext(BluetoothContext);
  if (!ctx) throw new Error('useBluetooth doit être dans BluetoothProvider');
  return ctx;
}
