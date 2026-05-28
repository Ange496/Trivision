// ============================================================
// screens/BluetoothScreen.js — Connexion Bluetooth ESP32
// Version améliorée avec bordures élégantes (inspirée HistoryScreen)
// ============================================================

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Animated, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { useBluetooth } from '../utils/BluetoothContext';
import Svg, { Polyline, Circle, Path, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

// ── Palette (cohérente avec HistoryScreen) ────────────────────────────────
const COLORS = {
  bg:          '#F0F9FF',
  bg2:         '#FFFFFF',
  bg3:         '#F8FBFF',
  border:      '#BAE6FD',
  border2:     '#7DD3FC',
  skyDeep:     '#0C4A6E',
  skyDark:     '#0369A1',
  skyMid:      '#7DD3FC',
  skyLight:    '#E0F5FE',
  orange:      '#FB923C',
  orangeDark:  '#C2410C',
  text:        '#0C4A6E',
  textSub:     '#0369A1',
  textMuted:   '#60A5B8',
  green:       '#22C55E',
  red:         '#EF4444',
  accent:      '#0369A1',
};

const SPACING = { sm: 6, md: 12, lg: 16, xl: 24 };
const RADIUS  = { sm: 6, md: 10, lg: 14 };

// ── Barres de signal améliorées ───────────────────────────────────────
function SignalBars({ rssi }) {
  const s = rssi >= -60 ? 4 : rssi >= -70 ? 3 : rssi >= -80 ? 2 : 1;
  const h = [5, 8, 11, 14];
  
  return (
    <View style={styles.signalContainer}>
      {h.map((ht, i) => (
        <View 
          key={i} 
          style={[
            styles.signalBar, 
            { 
              height: ht,
              backgroundColor: i < s ? COLORS.green : COLORS.border2,
              opacity: i < s ? 1 : 0.4
            }
          ]} 
        />
      ))}
      <Text style={styles.signalText}>{rssi} dBm</Text>
    </View>
  );
}

// ── Animation radar améliorée (inspirée des animations HistoryScreen) ──
function Radar({ scanning }) {
  const rings = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current
  ];
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!scanning) { 
      rings.forEach(r => r.setValue(0)); 
      rotation.setValue(0);
      return; 
    }
    
    const anims = rings.map((r, i) =>
      Animated.loop(Animated.sequence([
        Animated.delay(i * 700),
        Animated.timing(r, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(r, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]))
    );
    
    const rotateAnim = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    
    anims.forEach(a => a.start());
    rotateAnim.start();
    
    return () => {
      anims.forEach(a => a.stop());
      rotateAnim.stop();
    };
  }, [scanning]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.radarWrap}>
      {rings.map((r, i) => (
        <Animated.View key={i} style={[styles.radarRing, {
          opacity: r.interpolate({ inputRange: [0, .5, 1], outputRange: [.5, .2, 0] }),
          transform: [{ scale: r.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }],
        }]} />
      ))}
      <Animated.View style={[styles.radarScanLine, { transform: [{ rotate: spin }] }]}>
        <Svg width="100%" height="100%" style={styles.radarSvg}>
          <Path 
            d="M55,55 L55,5 A50,50 0 0,1 105,55" 
            stroke={COLORS.orange} 
            strokeWidth={2} 
            fill="none"
            strokeOpacity={0.6}
          />
        </Svg>
      </Animated.View>
      <View style={styles.radarCircle}>
        <Svg width={40} height={40} viewBox="0 0 24 24" fill="none"
          stroke={COLORS.accent} strokeWidth={1.5} strokeLinecap="round">
          <Polyline points="6.5 6.5 17.5 17.5" />
          <Polyline points="17.5 6.5 12 12 17.5 17.5" />
          <Polyline points="6.5 17.5 12 12" />
        </Svg>
      </View>
    </View>
  );
}

// ── Carte périphérique améliorée (style HistoryScreen) ────────────────
function DeviceCard({ device, connected, onPress }) {
  const sc = useRef(new Animated.Value(1)).current;
  
  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <TouchableOpacity
        style={[
          styles.devCard, 
          connected && styles.devCardConn,
          { borderLeftWidth: 3, borderLeftColor: connected ? COLORS.green : COLORS.border }
        ]}
        onPressIn={() => Animated.spring(sc, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => { 
          Animated.spring(sc, { toValue: 1, useNativeDriver: true }).start(); 
          onPress(); 
        }}
        activeOpacity={1}
      >
        <View style={[styles.devIcon, connected && { borderColor: COLORS.green }]}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
            stroke={connected ? COLORS.green : COLORS.textMuted}
            strokeWidth={2} strokeLinecap="round">
            <Polyline points="6.5 6.5 17.5 17.5" />
            <Polyline points="17.5 6.5 12 12 17.5 17.5" />
            <Polyline points="6.5 17.5 12 12" />
          </Svg>
        </View>
        <View style={styles.devInfo}>
          <Text style={styles.devName}>{device.name || 'ESP32 Device'}</Text>
          <Text style={styles.devMac}>{device.id}</Text>
          <SignalBars rssi={device.rssi ?? -80} />
        </View>
        <View style={[styles.badge, connected ? styles.badgeConn : styles.badgeAvail]}>
          <Text style={[styles.badgeTxt, { color: connected ? COLORS.green : COLORS.accent }]}>
            {connected ? 'CONNECTÉ' : 'DISPONIBLE'}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Header amélioré (inspiré HistoryScreen) ──────────────────────────
function BluetoothHeader({ isConnected, connectedDevice }) {
  return (
    <View style={styles.headerOuterWrapper}>
      {/* Bordure décorative supérieure (comme HistoryScreen) */}
      <View style={styles.headerTopBorder}>
        <Svg height="3" width="100%">
          <Defs>
            <LinearGradient id="btGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={COLORS.orange} stopOpacity="0" />
              <Stop offset="0.3" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="0.5" stopColor={COLORS.skyMid} stopOpacity="1" />
              <Stop offset="0.7" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="1" stopColor={COLORS.orange} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="3" fill="url(#btGrad)" />
        </Svg>
      </View>

      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIcon}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
              <Polyline points="6.5 6.5 17.5 17.5" stroke="#FFFFFF" strokeWidth={1.5} />
              <Polyline points="17.5 6.5 12 12 17.5 17.5" stroke="#FFFFFF" strokeWidth={1.5} />
              <Polyline points="6.5 17.5 12 12" stroke="#FFFFFF" strokeWidth={1.5} />
            </Svg>
          </View>
          <View>
            <Text style={styles.hTitle}>CONNEXION BLUETOOTH</Text>
            <Text style={styles.hSub}>
              {isConnected 
                ? `Connecté à ${connectedDevice?.name || 'ESP32'}` 
                : 'Aucun périphérique connecté'}
            </Text>
          </View>
        </View>
        
        <View style={[styles.headerBadge, isConnected && styles.headerBadgeActive]}>
          <View style={[styles.headerBadgeDot, isConnected && styles.headerBadgeDotActive]} />
          <Text style={styles.headerBadgeText}>
            {isConnected ? 'CONNECTÉ' : 'DÉCONNECTÉ'}
          </Text>
        </View>
      </View>

      {/* Métriques intégrées (comme HistoryScreen) */}
      <View style={styles.headerMetricsContainer}>
        <View style={styles.headerMetricsRow}>
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: '#FFFFFF' }]}>ESP32</Text>
            <Text style={styles.headerMLbl}>Périphérique</Text>
          </View>
          <View style={styles.headerMetricDivider} />
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: isConnected ? COLORS.green : COLORS.red }]}>
              {isConnected ? 'ACTIF' : 'INACTIF'}
            </Text>
            <Text style={styles.headerMLbl}>État</Text>
          </View>
          <View style={styles.headerMetricDivider} />
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: COLORS.skyMid }]}>SPP</Text>
            <Text style={styles.headerMLbl}>Protocole</Text>
          </View>
        </View>
      </View>

      {/* Bordure décorative inférieure avec accent orange (comme HistoryScreen) */}
      <View style={styles.headerBottomAccent}>
        <View style={styles.headerAccentLine} />
        <View style={styles.headerAccentDot} />
      </View>
    </View>
  );
}

// ── Écran principal amélioré ──────────────────────────────────────────
export default function BluetoothScreen() {
  const { pairedDevices, isScanning, isConnected, connectedDevice, connectionInfo,
          startScan, connectDevice, disconnect } = useBluetooth();

  const handlePress = (device) => {
    if (isConnected && connectedDevice?.id === device.id) {
      Alert.alert(
        'Déconnecter le périphérique',
        `Voulez-vous vous déconnecter de ${device.name || 'ESP32'} ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Déconnecter', style: 'destructive', onPress: disconnect },
        ]
      );
    } else {
      connectDevice(device);
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyDeep} />
      <View style={styles.container}>
        
        <FlatList
          data={pairedDevices}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <>
              <BluetoothHeader isConnected={isConnected} connectedDevice={connectedDevice} />
              
              {/* Zone de scan avec radar */}
              <View style={styles.scanSection}>
                <Radar scanning={isScanning} />
                
                <Text style={styles.scanStatus}>
                  {isScanning 
                    ? 'Recherche de périphériques en cours...'
                    : pairedDevices.length > 0 
                      ? `${pairedDevices.length} périphérique(s) trouvé(s)`
                      : 'Aucun périphérique trouvé'}
                </Text>

                <TouchableOpacity 
                  style={[styles.scanBtn, isScanning && styles.scanBtnDisabled]}
                  onPress={startScan} 
                  disabled={isScanning}>
                  {isScanning
                    ? (
                      <>
                        <ActivityIndicator size="small" color={COLORS.textMuted} />
                        <Text style={[styles.scanTxt, styles.scanTxtDisabled]}>RECHERCHE...</Text>
                      </>
                    )
                    : (
                      <>
                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth={2}>
                          <Circle cx="12" cy="12" r="10" />
                          <Path d="M12 8v4l3 3" />
                        </Svg>
                        <Text style={styles.scanTxt}>SCANNER</Text>
                      </>
                    )}
                </TouchableOpacity>
              </View>

              {/* Liste des périphériques */}
              {pairedDevices.length > 0 && (
                <Text style={styles.sectionTitle}>PÉRIPHÉRIQUES DÉTECTÉS</Text>
              )}
            </>
          )}
          ListEmptyComponent={!isScanning && (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Svg width={32} height={32} viewBox="0 0 24 24" fill="none"
                  stroke={COLORS.textMuted} strokeWidth={1.5}>
                  <Circle cx="12" cy="12" r="10" />
                  <Path d="M12 8v4M12 16h.01" />
                </Svg>
              </View>
              <Text style={styles.emptyTxt}>
                Activez le Bluetooth du robot{'\n'}
                et relancez la recherche.
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <DeviceCard 
              device={item} 
              connected={isConnected && connectedDevice?.id === item.id}
              onPress={() => handlePress(item)} 
            />
          )}
          ListFooterComponent={isConnected && (
            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth={2}>
                  <Circle cx="12" cy="12" r="10" />
                  <Path d="M12 16v-4M12 8h.01" />
                </Svg>
                <Text style={styles.infoTitle}>INFORMATIONS DE CONNEXION</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Périphérique</Text>
                <Text style={styles.infoVal}>{connectedDevice?.name || 'ESP32'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Adresse MAC</Text>
                <Text style={styles.infoVal}>{connectedDevice?.id || '--:--:--:--:--:--'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Protocole</Text>
                <Text style={styles.infoVal}>Bluetooth Classic (SPP)</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Débit</Text>
                <Text style={styles.infoVal}>115 200 bps</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Latence</Text>
                <Text style={[styles.infoVal, { color: COLORS.green }]}>{connectionInfo.latency}</Text>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.infoKey}>Stabilité</Text>
                <Text style={[styles.infoVal, { color: COLORS.green }]}>{connectionInfo.stability}</Text>
              </View>
            </View>
          )}
        />
      </View>
    </>
  );
}

// ── Styles améliorés (inspirés HistoryScreen) ──────────────────────────
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.bg 
  },

  // Header amélioré (copie exacte du style HistoryScreen)
  headerOuterWrapper: {
 backgroundColor: COLORS.skyDeep,
  borderBottomLeftRadius: 16,
  borderBottomRightRadius: 16,
  paddingTop: 40,
  paddingBottom: SPACING.md,
  shadowColor: COLORS.skyDeep,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.15,
  shadowRadius: 8,
  elevation: 6,
  overflow: 'hidden',
  },

  headerTopBorder: {
    height: 3,
  },

  headerContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl - 4,
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    flex: 1,
  },

  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },

  hTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 2,
  },

  hSub: {
    fontSize: 10,
    color: COLORS.skyMid,
    marginTop: 2,
  },

  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  headerBadgeActive: {
    borderColor: 'rgba(34,197,94,0.5)',
    backgroundColor: 'rgba(34,197,94,0.08)',
  },

  headerBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.red,
  },

  headerBadgeDotActive: {
    backgroundColor: COLORS.green,
  },

  headerBadgeText: {
    fontSize: 9,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  headerMetricsContainer: {
    marginHorizontal: SPACING.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },

  headerMetricsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  headerMetric: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },

  headerMetricDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 8,
  },

  headerMVal: {
    fontSize: 16,
    fontWeight: '500',
  },

  headerMLbl: {
    fontSize: 9,
    color: COLORS.skyMid,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },

  headerBottomAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 4,
  },

  headerAccentLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.orange,
    opacity: 0.6,
    borderRadius: 1,
  },

  headerAccentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
    marginLeft: 8,
    opacity: 0.8,
  },

  // Section scan
  scanSection: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },

  radarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 130,
    marginVertical: SPACING.md,
  },

  radarRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: COLORS.orange,
  },

  radarScanLine: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
  },

  radarSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },

  radarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.bg2,
    borderWidth: 2,
    borderColor: COLORS.border2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },

  scanStatus: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textSub,
    marginBottom: SPACING.md,
  },

  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.bg2,
  },

  scanBtnDisabled: {
    borderColor: COLORS.textMuted,
    opacity: 0.6,
  },

  scanTxt: {
    color: COLORS.accent,
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 2,
  },

  scanTxtDisabled: {
    color: COLORS.textMuted,
  },

  sectionTitle: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },

  list: {
    paddingBottom: SPACING.xl,
  },

  // Cartes périphériques (style HistoryScreen)
  devCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderRadius: RADIUS.md,
    gap: SPACING.md,
  },

  devCardConn: {
    backgroundColor: COLORS.green + '05',
    borderColor: COLORS.green,
  },

  devIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bg3,
    borderWidth: 1,
    borderColor: COLORS.border2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  devInfo: {
    flex: 1,
  },

  devName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },

  devMac: {
    fontSize: 9,
    color: COLORS.textMuted,
    fontFamily: 'Courier',
    marginTop: 2,
  },

  signalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginTop: 4,
  },

  signalBar: {
    width: 3,
    borderRadius: 1.5,
  },

  signalText: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginLeft: 6,
  },

  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },

  badgeConn: {
    backgroundColor: COLORS.green + '15',
    borderColor: COLORS.green + '44',
  },

  badgeAvail: {
    backgroundColor: COLORS.accent + '12',
    borderColor: COLORS.accent + '44',
  },

  badgeTxt: {
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.5,
  },

  // État vide (style HistoryScreen)
  empty: {
    paddingTop: 60,
    alignItems: 'center',
    gap: SPACING.md,
  },

  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.skyLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTxt: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Carte d'informations (style HistoryScreen)
  infoCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
  },

  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  infoTitle: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    fontWeight: '600',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '40',
  },

  infoKey: {
    fontSize: 11,
    color: COLORS.textSub,
  },

  infoVal: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '500',
  },
});