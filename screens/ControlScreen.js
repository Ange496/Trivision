// ============================================================
// screens/ControlScreen.js — Contrôle & Supervision robot
// Version améliorée avec bordures élégantes (inspirée HistoryScreen)
// CORRIGÉE - Plus d'erreur de Hook
// ============================================================

import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, StatusBar,
} from 'react-native';
import { useBluetooth } from '../utils/BluetoothContext';
import Svg, { Polygon, Rect, Path, Polyline, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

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
  rouge:       '#EF4444',
  vert:        '#22C55E',
  bleu:        '#38BDF8',
  accent:      '#0369A1',
};

const SPACING = { xs: 4, sm: 6, md: 12, lg: 16, xl: 24 };
const RADIUS  = { sm: 6, md: 10, lg: 14 };

// ── Bouton action amélioré ──────────────────────────────────────────
function ActionBtn({ label, color, onPress, disabled, icon }) {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={[styles.aBtnWrap, { transform: [{ scale: sc }] }]}>
      <TouchableOpacity
        style={[
          styles.aBtn, 
          { borderColor: color, backgroundColor: color + '08' },
          disabled && styles.aBtnDisabled
        ]}
        onPressIn={() => { if (!disabled) Animated.spring(sc, { toValue: 0.95, useNativeDriver: true }).start(); }}
        onPressOut={() => { 
          Animated.spring(sc, { toValue: 1, useNativeDriver: true }).start(); 
          if (!disabled) onPress?.(); 
        }}
        activeOpacity={1}
        disabled={disabled}
      >
        {icon}
        <Text style={[styles.aBtnTxt, { color }, disabled && { opacity: 0.4 }]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Compartiment visuel amélioré ────────────────────────────────────
function Comp({ label, count, color, isActive }) {
  const fill = useRef(new Animated.Value(Math.min(90, count * 3 + 5))).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(fill, { toValue: Math.min(90, count * 3 + 5), useNativeDriver: false }).start();
  }, [count]);

  useEffect(() => {
    if (!isActive) return;
    Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 200, useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0, duration: 400, useNativeDriver: false }),
    ]).start();
  }, [isActive]);

  const borderColor = glow.interpolate({ inputRange: [0, 1], outputRange: [COLORS.border, color] });
  const glowColor = glow.interpolate({ inputRange: [0, 1], outputRange: [color + '33', color + 'AA'] });

  return (
    <Animated.View style={[styles.comp, { borderColor }]}>
      <View style={styles.compHeader}>
        <View style={[styles.compDot, { backgroundColor: color }]} />
        <Text style={[styles.compLbl, { color }]}>{label}</Text>
      </View>
      <View style={styles.compInner}>
        <Animated.View style={[styles.compFill, { height: fill, backgroundColor: glowColor }]} />
      </View>
      <Text style={styles.compCnt}>{count}</Text>
    </Animated.View>
  );
}

// ── Ligne de log améliorée ───────────────────────────────────────────
function LogLine({ log }) {
  const c = log.type === 'success' ? COLORS.green : log.type === 'error' ? COLORS.red : COLORS.textMuted;
  return (
    <View style={styles.logLineContainer}>
      <View style={[styles.logDot, { backgroundColor: c }]} />
      <Text style={styles.logLine}>
        <Text style={styles.logTs}>[{log.time}] </Text>
        <Text style={{ color: c }}>{log.msg}</Text>
      </Text>
    </View>
  );
}

// ── Header amélioré (inspiré HistoryScreen) ──────────────────────────
function ControlHeader({ isConnected, isRunning, mode, onToggleMode }) {
  const runPulse = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(runPulse, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      Animated.timing(runPulse, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]));
    if (isRunning) loop.start(); else { loop.stop(); runPulse.setValue(1); }
    return () => loop.stop();
  }, [isRunning]);

  return (
    <View style={styles.headerOuterWrapper}>
      {/* Bordure décorative supérieure */}
      <View style={styles.headerTopBorder}>
        <Svg height="3" width="100%">
          <Defs>
            <LinearGradient id="ctrlGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={COLORS.orange} stopOpacity="0" />
              <Stop offset="0.3" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="0.5" stopColor={COLORS.skyMid} stopOpacity="1" />
              <Stop offset="0.7" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="1" stopColor={COLORS.orange} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="3" fill="url(#ctrlGrad)" />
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
            <Text style={styles.hTitle}>CONTRÔLE ROBOT</Text>
            <Text style={styles.hSub}>SUPERVISION ET COMMANDE</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={[styles.headerBadge, isRunning && styles.headerBadgeActive]} 
          onPress={onToggleMode}
          activeOpacity={0.7}>
          <Animated.View style={[
            styles.headerBadgeDot,
            isRunning && { backgroundColor: COLORS.green, opacity: runPulse }
          ]} />
          <Text style={styles.headerBadgeText}>
            {isRunning ? 'EXÉCUTION' : (isConnected ? 'PRÊT' : 'INACTIF')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Métriques intégrées */}
      <View style={styles.headerMetricsContainer}>
        <View style={styles.headerMetricsRow}>
          <View style={styles.headerMetric}>
            <Text style={[styles.headerMVal, { color: '#FFFFFF' }]}>{mode.toUpperCase()}</Text>
            <Text style={styles.headerMLbl}>Mode</Text>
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
            <Text style={[styles.headerMVal, { color: COLORS.skyMid }]}>EN LIGNE</Text>
            <Text style={styles.headerMLbl}>Communication</Text>
          </View>
        </View>
      </View>

      {/* Bordure décorative inférieure */}
      <View style={styles.headerBottomAccent}>
        <View style={styles.headerAccentLine} />
        <View style={styles.headerAccentDot} />
      </View>
    </View>
  );
}

// ── Écran principal amélioré (CORRIGÉ) ──────────────────────────────────────────
export default function ControlScreen() {
  const {
    isConnected, isRunning, mode,
    sensorData, compartiments, activeComp, logs,
    startTri, stopTri, toggleMode, resetCompartiments,
  } = useBluetooth();

  // ✅ CORRECTION 1: useRef au niveau racine du composant
  const logScrollRef = useRef(null);

  const detColor = sensorData.detected === 'ROUGE' ? COLORS.rouge :
                  sensorData.detected === 'VERT'  ? COLORS.vert  :
                  sensorData.detected === 'BLEU'  ? COLORS.bleu  : COLORS.textMuted;

  // ✅ CORRECTION 2: Fonction de défilement correctement définie
  const scrollToEnd = () => {
    logScrollRef.current?.scrollToEnd({ animated: true });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyDeep} />
      <View style={styles.container}>
        
        <ScrollView showsVerticalScrollIndicator={false}>
          
          <ControlHeader 
            isConnected={isConnected} 
            isRunning={isRunning} 
            mode={mode} 
            onToggleMode={toggleMode}
          />

          {/* Capteurs RGB */}
          <Text style={styles.sectionTitle}>CAPTEURS DE COULEUR</Text>
          <View style={styles.sensorRow}>
            {[
              { key: 'r', lbl: 'Rouge', c: '#f87171' },
              { key: 'g', lbl: 'Vert',  c: '#4ade80' },
              { key: 'b', lbl: 'Bleu',  c: '#60a5fa' },
            ].map(s => (
              <View key={s.key} style={styles.sCard}>
                <Text style={[styles.sVal, { color: s.c }]}>{s.key.toUpperCase()}:{sensorData[s.key]}</Text>
                <Text style={styles.sLbl}>{s.lbl}</Text>
              </View>
            ))}
            <View style={[styles.sCard, styles.sCardHighlight]}>
              <Text style={[styles.sVal, { color: detColor, fontSize: 11 }]}>{sensorData.detected || '---'}</Text>
              <Text style={styles.sLbl}>Détecté</Text>
            </View>
          </View>

          {/* Compartiments */}
          <View style={styles.vizBox}>
            <View style={styles.vizHeader}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth={2}>
                <Rect x="3" y="3" width="18" height="18" rx="2" />
                <Path d="M8 7v10M16 7v10M3 12h18" />
              </Svg>
              <Text style={styles.vizTitle}>COMPARTIMENTS DE TRI</Text>
            </View>
            <View style={styles.vizRow}>
              <Comp label="ROUGE" count={compartiments.rouge} color={COLORS.rouge} isActive={activeComp === 'rouge'} />
              <Comp label="VERT"  count={compartiments.vert}  color={COLORS.vert}  isActive={activeComp === 'vert'} />
              <Comp label="BLEU"  count={compartiments.bleu}  color={COLORS.bleu}  isActive={activeComp === 'bleu'} />
            </View>
            <Text style={styles.vizTotal}>
              Total : {compartiments.rouge + compartiments.vert + compartiments.bleu} objet(s) triés
            </Text>
          </View>

          {/* Boutons d'action */}
          <Text style={styles.sectionTitle}>COMMANDES</Text>
          <View style={styles.actGrid}>
            <ActionBtn 
              label="DÉMARRER" 
              color={COLORS.green} 
              onPress={startTri} 
              disabled={!isConnected || isRunning}
              icon={
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={COLORS.green} strokeWidth={2}>
                  <Polygon points="5 3 19 12 5 21 5 3" fill={COLORS.green + '33'} />
                </Svg>
              } 
            />
            <ActionBtn 
              label="ARRÊTER" 
              color={COLORS.red} 
              onPress={stopTri} 
              disabled={!isConnected || !isRunning}
              icon={
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={COLORS.red} strokeWidth={2}>
                  <Rect x="6" y="6" width="12" height="12" rx="2" fill={COLORS.red + '33'} />
                </Svg>
              } 
            />
            <ActionBtn 
              label="MODE" 
              color={COLORS.accent} 
              onPress={toggleMode} 
              disabled={!isConnected}
              icon={
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth={2} strokeLinecap="round">
                  <Path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                </Svg>
              } 
            />
            <ActionBtn 
              label="RESET" 
              color={COLORS.orange} 
              onPress={resetCompartiments} 
              disabled={!isConnected}
              icon={
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={COLORS.orange} strokeWidth={2} strokeLinecap="round">
                  <Polyline points="1 4 1 10 7 10" />
                  <Path d="M3.51 15a9 9 0 1 0 .49-3.17" />
                </Svg>
              } 
            />
          </View>

          {/* Bannière running améliorée */}
          {isRunning && (
            <Animated.View style={styles.runBanner}>
              <View style={styles.runBannerContent}>
                <Animated.View style={styles.runDot} />
                <Text style={styles.runTxt}>TRI EN COURS</Text>
                <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={COLORS.green} strokeWidth={2}>
                  <Circle cx="12" cy="12" r="10" />
                  <Polyline points="12 6 12 12 16 14" />
                </Svg>
              </View>
            </Animated.View>
          )}

          {/* Journal de bord amélioré - CORRIGÉ */}
          <View style={styles.logBox}>
            <View style={styles.logHeader}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth={2}>
                <Path d="M4 4h16v16H4z" />
                <Path d="M8 8h8M8 12h6M8 16h4" />
              </Svg>
              <Text style={styles.logTitle}>JOURNAL DE BORD</Text>
            </View>
            
            {/* ✅ CORRECTION 3: Utilisation correcte de la référence */}
            <ScrollView
              ref={logScrollRef}
              style={styles.logScroll}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={scrollToEnd}
            >
              {logs.length === 0 ? (
                <View style={styles.logEmpty}>
                  <Text style={styles.logEmptyTxt}>Aucun événement enregistré</Text>
                </View>
              ) : (
                logs.slice(0, 30).map((l, i) => <LogLine key={i} log={l} />)
              )}
            </ScrollView>
          </View>

          <View style={{ height: 30 }} />
        </ScrollView>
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

  // Header amélioré (style HistoryScreen)
  headerOuterWrapper: {
    backgroundColor: COLORS.skyDeep,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingTop: 40,
    paddingBottom: 10,
    shadowColor: COLORS.skyDeep,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    overflow: 'hidden',
    marginBottom: SPACING.md,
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

  // Sections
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

  // Capteurs
  sensorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },

  sCard: {
    flex: 1,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  sCardHighlight: {
    borderColor: COLORS.skyMid,
    backgroundColor: COLORS.skyLight,
  },

  sVal: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Courier',
  },

  sLbl: {
    fontSize: 8,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    marginTop: 3,
    letterSpacing: 0.5,
  },

  // Compartiments
  vizBox: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  vizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  vizTitle: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: '600',
  },

  vizRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-end',
    height: 110,
  },

  comp: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: COLORS.bg3,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },

  compHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: SPACING.sm,
  },

  compDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  compInner: {
    width: '80%',
    height: 90,
    justifyContent: 'flex-end',
    marginVertical: SPACING.sm,
  },

  compFill: {
    width: '100%',
    borderRadius: RADIUS.sm,
    opacity: 0.8,
  },

  compLbl: {
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  compCnt: {
    fontSize: 11,
    color: COLORS.textSub,
    fontFamily: 'Courier',
    fontWeight: '500',
  },

  vizTotal: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.textSub,
    marginTop: SPACING.md,
    fontWeight: '500',
  },

  // Boutons d'action
  actGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },

  aBtnWrap: {
    width: '48%',
  },

  aBtn: {
    borderWidth: 1.5,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'center',
  },

  aBtnDisabled: {
    opacity: 0.4,
  },

  aBtnTxt: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },

  // Bannière running
  runBanner: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.green + '08',
    borderWidth: 1,
    borderColor: COLORS.green + '40',
    borderRadius: RADIUS.lg,
  },

  runBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },

  runDot: {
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

  runTxt: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
  },

  // Journal de bord
  logBox: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.bg2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    shadowColor: COLORS.skyDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  logTitle: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: '600',
  },

  logScroll: {
    maxHeight: 130,
  },

  logLineContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  logDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 6,
  },

  logLine: {
    flex: 1,
    fontSize: 9,
    lineHeight: 18,
    fontFamily: 'Courier',
    color: COLORS.textSub,
  },

  logTs: {
    color: COLORS.textMuted,
  },

  logEmpty: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },

  logEmptyTxt: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontStyle: 'italic',
  },
});