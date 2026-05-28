// ============================================================
// screens/HistoryScreen.js — Historique des tris (thème Bleu ciel + Orange)
// ============================================================

import React, { useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, ScrollView, Animated,
} from 'react-native';
import { useBluetooth } from '../utils/BluetoothContext';
import Svg, { Circle, Path, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

// ── Palette ────────────────────────────────────────────────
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
  bleu:        '#0369A1',
};

const SPACING = { sm: 6, md: 12, lg: 16, xl: 24 };
const RADIUS  = { sm: 6, md: 10, lg: 14 };

function getColorForItem(couleur) {
  switch (couleur?.toLowerCase()) {
    case 'rouge': return COLORS.rouge;
    case 'vert':  return COLORS.vert;
    case 'bleu':  return COLORS.bleu;
    default:      return COLORS.textMuted;
  }
}

const FILTERS = [
  { key: 'all',    label: 'Tous'    },
  { key: 'rouge',  label: 'Rouge'   },
  { key: 'vert',   label: 'Vert'    },
  { key: 'bleu',   label: 'Bleu'    },
  { key: 'erreur', label: 'Erreurs' },
];

// ── Barre de progression ───────────────────────────────────
function TauxBar({ taux }) {
  const pct = parseFloat(taux) || 0;
  const anim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: pct / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [pct]);

  return (
    <View style={hdrStyles.tauxWrap}>
      <View style={hdrStyles.tauxRow}>
        <Text style={hdrStyles.tauxLbl}>TAUX DE RÉUSSITE</Text>
        <Text style={hdrStyles.tauxVal}>{taux}</Text>
      </View>
      <View style={hdrStyles.barBg}>
        <Animated.View style={[
          hdrStyles.barFill,
          { width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
        ]} />
      </View>
    </View>
  );
}

// ── Header amélioré avec bordures élégantes ──────────────────
function HistoryHeader({ stats, onClear }) {
  return (
    <View style={hdrStyles.outerWrapper}>
      {/* Bordure décorative supérieure */}
      <View style={hdrStyles.topBorder}>
        <Svg height="3" width="100%">
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={COLORS.orange} stopOpacity="0" />
              <Stop offset="0.3" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="0.5" stopColor={COLORS.skyMid} stopOpacity="1" />
              <Stop offset="0.7" stopColor={COLORS.orange} stopOpacity="1" />
              <Stop offset="1" stopColor={COLORS.orange} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="3" fill="url(#grad)" />
        </Svg>
      </View>

      <View style={hdrStyles.wrapper}>
        {/* Ligne titre + bouton effacer */}
        <View style={hdrStyles.topRow}>
          <View style={hdrStyles.left}>
            <View style={hdrStyles.icon}>
              <Svg width={18} height={18} viewBox="0 0 24 24"
                fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round">
                <Circle cx="12" cy="12" r="10" />
                <Path d="M12 6v6l4 2" />
              </Svg>
            </View>
            <View>
              <Text style={hdrStyles.title}>HISTORIQUE</Text>
              <Text style={hdrStyles.sub}>
                {stats.total > 0
                  ? `${stats.date} — ${stats.total} enregistrement(s)`
                  : 'Aucune donnée'}
              </Text>
            </View>
          </View>

          {stats.total > 0 && (
            <TouchableOpacity style={hdrStyles.clearBtn} onPress={onClear} activeOpacity={0.7}>
              <Svg width={11} height={11} viewBox="0 0 24 24"
                fill="none" stroke={COLORS.red} strokeWidth={2.5} strokeLinecap="round">
                <Path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </Svg>
              <Text style={hdrStyles.clearTxt}>EFFACER</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Métriques intégrées avec séparateurs élégants */}
        <View style={hdrStyles.metricsContainer}>
          <View style={hdrStyles.metricsRow}>
            <View style={hdrStyles.metric}>
              <Text style={[hdrStyles.mVal, { color: '#FFFFFF' }]}>{stats.total}</Text>
              <Text style={hdrStyles.mLbl}>Total</Text>
            </View>
            <View style={hdrStyles.metricDivider} />
            <View style={hdrStyles.metric}>
              <Text style={[hdrStyles.mVal, { color: COLORS.green }]}>{stats.reussis}</Text>
              <Text style={hdrStyles.mLbl}>Réussis</Text>
            </View>
            <View style={hdrStyles.metricDivider} />
            <View style={hdrStyles.metric}>
              <Text style={[hdrStyles.mVal, { color: COLORS.red }]}>{stats.erreurs}</Text>
              <Text style={hdrStyles.mLbl}>Erreurs</Text>
            </View>
          </View>
        </View>

        {/* Barre taux de réussite */}
        <View style={hdrStyles.tauxContainer}>
          <TauxBar taux={stats.taux} />
        </View>
      </View>

      {/* Bordure décorative inférieure avec accent orange */}
      <View style={hdrStyles.bottomAccent}>
        <View style={hdrStyles.accentLine} />
        <View style={hdrStyles.accentDot} />
      </View>
    </View>
  );
}

// ── Ligne item historique ──────────────────────────────────
function HistItem({ entry }) {
  const dot      = getColorForItem(entry.couleur);
  const isOk     = entry.ok;
  const tagColor = isOk
    ? entry.mode === 'couleur' ? COLORS.skyDark : COLORS.orange
    : COLORS.red;
  const tagLabel = isOk ? entry.mode.toUpperCase() : 'ERREUR';

  return (
    <View style={[
      styles.hItem,
      { borderLeftColor: isOk ? COLORS.green : COLORS.red },
    ]}>
      <View style={[styles.hDot, { backgroundColor: dot }]} />
      <View style={styles.hInfo}>
        <Text style={styles.hRes}>{entry.couleur.toUpperCase()} · {entry.forme}</Text>
        <Text style={styles.hMeta}>
          {entry.time} · {entry.date} · {entry.duree !== '--' ? entry.duree + 's' : '--'}
        </Text>
      </View>
      <View style={[styles.hTag, {
        backgroundColor: tagColor + '18',
        borderColor:     tagColor + '44',
      }]}>
        <Text style={[styles.hTagTxt, { color: tagColor }]}>{tagLabel}</Text>
      </View>
    </View>
  );
}

// ── Carte couleur ──────────────────────────────────────────
function ColorCard({ label, count, color }) {
  return (
    <View style={styles.colorCard}>
      <View style={[styles.cDot, { backgroundColor: color }]} />
      <Text style={[styles.cNum, { color }]}>{count}</Text>
      <Text style={styles.cLbl}>{label}</Text>
    </View>
  );
}

// ── Chip filtre ────────────────────────────────────────────
function FilterChip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipOn]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtOn]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Écran ─────────────────────────────────────────────────
export default function HistoryScreen() {
  const { history, clearHistory } = useBluetooth();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all')    return history;
    if (filter === 'erreur') return history.filter(h => !h.ok);
    return history.filter(h => h.couleur === filter);
  }, [history, filter]);

  const stats = useMemo(() => {
    const t = history.length;
    const r = history.filter(h => h.ok).length;
    return {
      total:   t,
      reussis: r,
      erreurs: t - r,
      rouge:   history.filter(h => h.couleur === 'rouge' && h.ok).length,
      vert:    history.filter(h => h.couleur === 'vert'  && h.ok).length,
      bleu:    history.filter(h => h.couleur === 'bleu'  && h.ok).length,
      taux:    t > 0 ? ((r / t) * 100).toFixed(1) + '%' : '--',
      date:    history[0]?.date ?? '',
    };
  }, [history]);

  const confirmClear = () => Alert.alert(
    "Effacer l'historique",
    `Supprimer les ${history.length} enregistrement(s) ?`,
    [
      { text: 'Annuler',  style: 'cancel' },
      { text: 'Effacer',  style: 'destructive', onPress: clearHistory },
    ]
  );

  const ListHeader = () => (
    <>
      {/* Compartiments par couleur */}
      <View style={styles.colorRow}>
        <ColorCard label="ROUGE" count={stats.rouge} color={COLORS.rouge} />
        <ColorCard label="VERT"  count={stats.vert}  color={COLORS.vert}  />
        <ColorCard label="BLEU"  count={stats.bleu}  color={COLORS.bleu}  />
      </View>

      {/* Filtres */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map(f => (
          <FilterChip
            key={f.key}
            label={f.label}
            active={filter === f.key}
            onPress={() => setFilter(f.key)}
          />
        ))}
      </ScrollView>

      {/* Label section */}
      <Text style={styles.secTitle}>TRIS ENREGISTRÉS</Text>
    </>
  );

  return (
    <View style={styles.container}>
      <HistoryHeader stats={stats} onClear={confirmClear} />

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Svg width={28} height={28} viewBox="0 0 24 24"
                fill="none" stroke={COLORS.textMuted} strokeWidth={1.5} strokeLinecap="round">
                <Circle cx="12" cy="12" r="10" />
                <Path d="M8 12h8M12 8v8" strokeOpacity={0.4} />
              </Svg>
            </View>
            <Text style={styles.emptyTxt}>
              {history.length === 0
                ? 'Aucun tri enregistré.\nDémarrez le robot pour commencer.'
                : 'Aucun résultat pour ce filtre.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => <HistItem entry={item} />}
      />
    </View>
  );
}

// ── Styles header améliorés ──────────────────────────────────
const hdrStyles = StyleSheet.create({
outerWrapper: {
  backgroundColor: COLORS.skyDeep,
  borderBottomLeftRadius: 16,
  borderBottomRightRadius: 16,
  paddingTop: 30,
    paddingBottom: SPACING.md,
  shadowColor: COLORS.skyDeep,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.15,
  shadowRadius: 8,
  elevation: 6,
  overflow: 'hidden',
},

  topBorder: {
    height: 3,
  },

  wrapper: {
    backgroundColor: COLORS.skyDeep,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl - 4,
    paddingBottom: SPACING.md,
  },

  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    flex: 1,
  },

  icon: {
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

  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 2,
  },

  sub: {
    fontSize: 10,
    color: COLORS.skyMid,
    marginTop: 2,
  },

  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: 'rgba(239,68,68,0.5)',
    backgroundColor: 'rgba(239,68,68,0.08)',
  },

  clearTxt: {
    fontSize: 9,
    fontWeight: '500',
    color: COLORS.red,
    letterSpacing: 0.5,
  },

  metricsContainer: {
    marginHorizontal: SPACING.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },

  metricsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  metric: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },

  metricDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 8,
  },

  mVal: {
    fontSize: 16,
    fontWeight: '500',
  },

  mLbl: {
    fontSize: 9,
    color: COLORS.skyMid,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },

  tauxContainer: {
    marginTop: 8,
    marginHorizontal: SPACING.lg,
    paddingHorizontal: 0,
    paddingBottom: 14,
  },

  tauxWrap: {},

  tauxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  tauxLbl: {
    fontSize: 9,
    color: COLORS.skyMid,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  tauxVal: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.green,
  },

  barBg: {
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.06)',
  },

  barFill: {
    height: 5,
    borderRadius: 99,
    backgroundColor: COLORS.green,
  },

  bottomAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 4,
  },

  accentLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.orange,
    opacity: 0.6,
    borderRadius: 1,
  },

  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
    marginLeft: 8,
    opacity: 0.8,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  list: {
    paddingBottom: SPACING.xl,
  },

  colorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.bg2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  colorCard: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.bg3,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.sm + 2,
  },

  cDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  cNum: {
    fontSize: 15,
    fontWeight: '500',
  },

  cLbl: {
    fontSize: 8,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  filters: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border2,
    backgroundColor: COLORS.bg3,
  },

  chipOn: {
    borderColor: COLORS.skyDark,
    backgroundColor: COLORS.skyDark + '14',
  },

  chipTxt: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textSub,
  },

  chipTxtOn: {
    color: COLORS.skyDark,
  },

  secTitle: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },

  hItem: {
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
    gap: SPACING.sm,
  },

  hDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    flexShrink: 0,
  },

  hInfo: {
    flex: 1,
  },

  hRes: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.text,
  },

  hMeta: {
    fontSize: 9,
    color: COLORS.textMuted,
    fontFamily: 'Courier',
    marginTop: 2,
  },

  hTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },

  hTagTxt: {
    fontSize: 9,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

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
});