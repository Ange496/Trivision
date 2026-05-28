// ============================================================
// screens/HomeScreen.js — Tableau de bord (thème Bleu ciel + Orange)
// Version améliorée avec bordures élégantes
// ============================================================

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useBluetooth } from '../utils/BluetoothContext';
import { SPACING, RADIUS } from '../utils/theme';
import Svg, { Path, Polyline, Circle, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

// ── Palette bleu ciel + orange ────────────────────────────

const COLORS = {
  bg:        '#F0F9FF',
  bg2:       '#FFFFFF',
  bg3:       '#F8FBFF',
  border:    '#BAE6FD',
  border2:   '#7DD3FC',
  accent:    '#0369A1',
  text:      '#0C4A6E',
  textSub:   '#0369A1',
  textMuted: '#60A5B8',
  green:     '#22C55E',
  red:       '#EF4444',
  orange:    '#FB923C',
  rouge:     '#EF4444',
  vert:      '#22C55E',
  bleu:      '#38BDF8',
  skyLight:  '#E0F5FE',
  skyMid:    '#7DD3FC',
  skyDark:   '#0369A1',
  skyDeep:   '#0C4A6E',
  orangeLight:'#FFF0E5',
  orangeMid: '#FDBA74',
  orangeDark:'#C2410C',
};

function getColorForItem(couleur) {
  switch (couleur?.toLowerCase()) {
    case 'rouge': return COLORS.rouge;
    case 'vert':  return COLORS.vert;
    case 'bleu':  return COLORS.bleu;
    default:      return COLORS.textMuted;
  }
}

// ── Sous-composants ────────────────────────────────────────

function StatCard({ value, label, color }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statNum, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function CompCard({ count, label, color }) {
  return (
    <View style={styles.compCard}>
      <Text style={[styles.compNum, { color }]}>{count}</Text>
      <Text style={[styles.compLabel, { color }]}>{label}</Text>
    </View>
  );
}

function QuickButton({ label, sub, color, onPress, icon }) {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <TouchableOpacity
        style={[styles.qBtn, { borderColor: color + '55' }]}
        onPressIn={() =>
          Animated.spring(sc, { toValue: 0.97, useNativeDriver: true }).start()
        }
        onPressOut={() => {
          Animated.spring(sc, { toValue: 1, useNativeDriver: true }).start();
          onPress?.();
        }}
        activeOpacity={1}
      >
        <View style={[styles.qIcon, { backgroundColor: color + '18', borderColor: color + '44' }]}>
          {icon}
        </View>
        <View style={styles.qInfo}>
          <Text style={styles.qLabel}>{label}</Text>
          <Text style={styles.qSub}>{sub}</Text>
        </View>
        <Text style={styles.qArrow}>›</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function RecentItem({ entry }) {
  const dot = getColorForItem(entry.couleur);
  const ok  = entry.ok;
  return (
    <View style={styles.recent}>
      <View style={[styles.rdot, { backgroundColor: dot }]} />
      <View style={styles.rInfo}>
        <Text style={styles.rName}>{entry.couleur.toUpperCase()} · {entry.forme}</Text>
        <Text style={styles.rTime}>{entry.time} · {entry.duree}s</Text>
      </View>
      <View style={[styles.rBadge, ok ? styles.rOk : styles.rErr]}>
        <Text style={[styles.rBadgeTxt, { color: ok ? COLORS.green : COLORS.red }]}>
          {ok ? 'OK' : 'ERR'}
        </Text>
      </View>
    </View>
  );
}

// ── Header amélioré avec bordures élégantes (inspiré HistoryScreen) ──
function HomeHeader({ isConnected, connectedDevice, pulse }) {
  return (
    <View style={styles.headerOuterWrapper}>
      {/* Bordure décorative supérieure */}
      <View style={styles.headerTopBorder}>
        <Svg height="3" width="100%">
          <Defs>
            <LinearGradient id="homeGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={COLORS.orange} stopOpacity="0" />
              <Stop offset="0.3" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="0.5" stopColor={COLORS.skyMid} stopOpacity="1" />
              <Stop offset="0.7" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="1" stopColor={COLORS.orange} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="3" fill="url(#homeGrad)" />
        </Svg>
      </View>

      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIcon}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
              <Path 
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
                stroke="#FFFFFF" 
                strokeWidth={1.5} 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <View>
            <Text style={styles.hTitle}>ROBOT TRIEUR</Text>
            <Text style={styles.hSub}>SYSTÈME DE TRI INTELLIGENT · v1.0</Text>
          </View>
        </View>
        
        <View style={[styles.headerBadge, isConnected && styles.headerBadgeActive]}>
          <Animated.View style={[
            styles.headerBadgeDot,
            { opacity: isConnected ? pulse : 0.5 }
          ]} />
          <Text style={styles.headerBadgeText}>
            {isConnected ? 'CONNECTÉ' : 'DÉCONNECTÉ'}
          </Text>
        </View>
      </View>

      {/* Métriques intégrées */}
      <View style={styles.headerMetricsContainer}>
        <View style={styles.headerMetricsRow}>
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: '#FFFFFF' }]}>ESP32</Text>
            <Text style={styles.headerMLbl}>Processeur</Text>
          </View>
          <View style={styles.headerMetricDivider} />
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: isConnected ? COLORS.green : COLORS.red }]}>
              {isConnected ? 'ACTIF' : 'INACTIF'}
            </Text>
            <Text style={styles.headerMLbl}>État système</Text>
          </View>
          <View style={styles.headerMetricDivider} />
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: COLORS.skyMid }]}>
              {connectedDevice?.rssi ?? '-52'} dBm
            </Text>
            <Text style={styles.headerMLbl}>Signal</Text>
          </View>
        </View>
      </View>

      {/* Bordure décorative inférieure avec accent orange */}
      <View style={styles.headerBottomAccent}>
        <View style={styles.headerAccentLine} />
        <View style={styles.headerAccentDot} />
      </View>
    </View>
  );
}

// ── Écran principal ─────────────────────────────────────────────────

export default function HomeScreen() {
  const nav = useNavigation();
  const { isConnected, connectedDevice, history, compartiments, loadHistory } = useBluetooth();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => { loadHistory(); }, []);

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.3, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
    ]));
    if (isConnected) loop.start();
    else { loop.stop(); pulse.setValue(1); }
    return () => loop.stop();
  }, [isConnected]);

  const total   = history.length;
  const reussis = history.filter(h => h.ok).length;
  const taux    = total > 0 ? ((reussis / total) * 100).toFixed(1) + '%' : '--';

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyDeep} />
      <View style={styles.container}>
        
        <ScrollView showsVerticalScrollIndicator={false}>
          
          {/* Header intégré dans ScrollView (pour garder le défilement) */}
          <HomeHeader isConnected={isConnected} connectedDevice={connectedDevice} pulse={pulse} />

          {/* Statut connexion - style amélioré */}
          <View style={styles.statusBanner}>
            <Animated.View style={[
              styles.sDot,
              {
                backgroundColor: isConnected ? COLORS.green : COLORS.red,
                opacity: isConnected ? pulse : 1,
              },
            ]} />
            <View>
              <Text style={[styles.sLabel, { color: isConnected ? COLORS.green : COLORS.red }]}>
                {isConnected ? 'CONNECTÉ · ' + (connectedDevice?.name || 'ESP32') : 'NON CONNECTÉ'}
              </Text>
              <Text style={styles.sVal}>
                {isConnected
                  ? 'Prêt pour le tri · ' + (connectedDevice?.rssi ?? '-52') + ' dBm'
                  : 'Aller sur Bluetooth pour connecter'}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <Text style={styles.secTitle}>STATISTIQUES GLOBALES</Text>
          <View style={styles.statsGrid}>
            <StatCard value={String(total)} label="Tris effectués"  color={COLORS.skyDark} />
            <StatCard value={taux}          label="Taux réussite"   color={COLORS.green} />
            <StatCard value="2.5s"          label="Temps moyen"     color={COLORS.orange} />
            <StatCard value="3"             label="Compartiments"   color={COLORS.textMuted} />
          </View>

          {/* Compartiments */}
          <Text style={styles.secTitle}>COMPARTIMENTS</Text>
          <View style={styles.compRow}>
            <CompCard count={compartiments.rouge} label="ROUGE" color={COLORS.rouge} />
            <CompCard count={compartiments.vert}  label="VERT"  color={COLORS.vert} />
            <CompCard count={compartiments.bleu}  label="BLEU"  color={COLORS.skyDark} />
          </View>

          {/* Actions rapides */}
          <Text style={styles.secTitle}>ACTIONS RAPIDES</Text>

          <QuickButton
            label="Démarrer le tri"
            sub="Lancer un cycle de tri"
            color={COLORS.green}
            onPress={() => nav.navigate('Contrôle')}
            icon={
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
                stroke={COLORS.green} strokeWidth={2} strokeLinecap="round">
                <Path d="M5 3l14 9-14 9V3z" />
              </Svg>
            }
          />

          <QuickButton
            label="Connexion Bluetooth"
            sub="Gérer les périphériques"
            color={COLORS.skyDark}
            onPress={() => nav.navigate('Bluetooth')}
            icon={
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
                stroke={COLORS.skyDark} strokeWidth={2} strokeLinecap="round">
                <Polyline points="6.5 6.5 17.5 17.5" />
                <Polyline points="17.5 6.5 12 12 17.5 17.5" />
                <Polyline points="6.5 17.5 12 12" />
              </Svg>
            }
          />

          <QuickButton
            label="Voir l'historique"
            sub={total + ' tris enregistrés'}
            color={COLORS.orange}
            onPress={() => nav.navigate('Historique')}
            icon={
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
                stroke={COLORS.orange} strokeWidth={2} strokeLinecap="round">
                <Circle cx="12" cy="12" r="10" />
                <Polyline points="12 6 12 12 16 14" />
              </Svg>
            }
          />

          {/* Tris récents */}
          <Text style={styles.secTitle}>TRIS RÉCENTS</Text>
          {history.length === 0
            ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Svg width={28} height={28} viewBox="0 0 24 24"
                    fill="none" stroke={COLORS.textMuted} strokeWidth={1.5} strokeLinecap="round">
                    <Circle cx="12" cy="12" r="10" />
                    <Path d="M8 12h8M12 8v8" strokeOpacity={0.4} />
                  </Svg>
                </View>
                <Text style={styles.emptyTxt}>Aucun tri enregistré</Text>
              </View>
            )
            : history.slice(0, 5).map(e => <RecentItem key={e.id} entry={e} />)
          }

          <View style={{ height: 30 }} />
        </ScrollView>
      </View>
    </>
  );
}

// ── Styles améliorés ─────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // Header amélioré (style HistoryScreen)
  headerOuterWrapper: {
    backgroundColor: COLORS.skyDeep,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    paddingTop: 40,
    marginBottom: SPACING.md,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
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
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },

  hSub: {
    fontSize: 9,
    color: COLORS.skyMid,
    letterSpacing: 0.5,
    marginTop: 2,
  },

  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  headerBadgeActive: {
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderColor: 'rgba(34,197,94,0.4)',
  },

  headerBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 2,
  },

  headerBadgeText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  headerMetricsContainer: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
    borderRadius: 12,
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
    fontSize: 14,
    fontWeight: '600',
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

  // Statut
  statusBanner: {
    margin: SPACING.lg,
    marginTop: 0,
    padding: SPACING.md,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border2,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  sDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 2,
  },

  sLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  sVal: {
    fontSize: 10,
    color: COLORS.textSub,
    marginTop: 2,
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },

  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  statNum: {
    fontSize: 22,
    fontWeight: '600',
  },

  statLabel: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
    fontWeight: '500',
  },

  // Compartiments
  compRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  compCard: {
    flex: 1,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  compNum: {
    fontSize: 20,
    fontWeight: '600',
  },

  compLabel: {
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 3,
  },

  // Sections
  secTitle: {
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },

  // Boutons rapides
  qBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    gap: SPACING.md,
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  qIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qInfo: { flex: 1 },

  qLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  qSub: {
    fontSize: 10,
    color: COLORS.textSub,
    marginTop: 2,
  },

  qArrow: {
    color: COLORS.textMuted,
    fontSize: 18,
    fontWeight: '300',
  },

  // Tris récents
  recent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.bg3,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },

  rdot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  rInfo: { flex: 1 },

  rName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },

  rTime: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 2,
    fontFamily: 'Courier',
  },

  rBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },

  rOk: {
    backgroundColor: COLORS.green + '10',
    borderColor: COLORS.green + '40',
  },

  rErr: {
    backgroundColor: COLORS.red + '10',
    borderColor: COLORS.red + '40',
  },

  rBadgeTxt: {
    fontSize: 9,
    fontWeight: '600',
  },

  // Vide
  empty: {
    margin: SPACING.lg,
    padding: SPACING.xl,
    backgroundColor: COLORS.skyLight,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border2,
    borderStyle: 'dashed',
    gap: SPACING.md,
  },

  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.bg2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTxt: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});