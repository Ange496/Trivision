// ============================================================
// utils/BluetoothContext.js
// Contexte global — État Bluetooth, commandes, historique
// Robot Trieur App · ADJE Ange Emmanuel Stéphane
// ============================================================

import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// import RNBluetoothClassic from 'react-native-bluetooth-classic'; // prod

const BluetoothContext = createContext(null);

export function BluetoothProvider({ children }) {
  const [isConnected,     setIsConnected]     = useState(false);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [pairedDevices,   setPairedDevices]   = useState([]);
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

  useEffect(() => { loadHistory(); }, []);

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

  const startScan = useCallback(async () => {
    setIsScanning(true);
    try {
      // PROD: const bonded = await RNBluetoothClassic.getBondedDevices();
      await new Promise(r => setTimeout(r, 2000));
      setPairedDevices([
        { id: 'A4:CF:12:88:3B:09', name: 'RobotTrieur', rssi: -52 },
        { id: 'B0:A7:32:15:CC:F2', name: 'ESP32-DEV-2', rssi: -78 },
        { id: '00:1A:7D:DA:71:13', name: 'Arduino-BT',  rssi: -91 },
      ]);
      addLog('Scan terminé : 3 périphérique(s) trouvé(s)', 'info');
    } catch (err) {
      addLog('Erreur scan : ' + err.message, 'error');
    } finally {
      setIsScanning(false);
    }
  }, [addLog]);

  const connectDevice = useCallback(async (device) => {
    addLog('Connexion à ' + device.name + '...', 'info');
    try {
      // PROD: deviceRef.current = await RNBluetoothClassic.connectToDevice(device.id);
      await new Promise(r => setTimeout(r, 1500));
      setConnectedDevice(device);
      setIsConnected(true);
      setConnectionInfo({ latency: '~120 ms', stability: '98 %' });
      addLog('Connecté à ' + device.name, 'success');
    } catch (err) {
      addLog('Échec connexion : ' + err.message, 'error');
    }
  }, [addLog]);

  const disconnect = useCallback(async () => {
    try {
      // await deviceRef.current?.disconnect();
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
      // PROD: await deviceRef.current.write(cmd + '\n');
      //       return (await deviceRef.current.read())?.trim();
      await new Promise(r => setTimeout(r, 100));
      const cl = ['ROUGE','VERT','BLEU'];
      const fo = ['CARRE','RECTANGLE','CERCLE'];
      const c  = cl[Math.floor(Math.random() * 3)];
      const f  = fo[Math.floor(Math.random() * 3)];
      return Math.random() > 0.1 ? `OK:${c}:${f}` : 'ERR:INCONNU';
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
      startScan, connectDevice, disconnect,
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
