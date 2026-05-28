// ============================================================
// utils/theme.js — Palette & design tokens
// Thème sombre techno-industriel — Robot Trieur App
// ============================================================

export const COLORS = {
  bg:       '#F0F9FF',   // bleu ciel très clair
  bg2:      '#FFFFFF',
  bg3:      '#F8FBFF',
  border:   '#BAE6FD',
  border2:  '#7DD3FC',
  accent:   '#0369A1',   // bleu ciel foncé (remplace violet/blanc)
  text:     '#0C4A6E',
  textSub:  '#0369A1',
  textMuted:'#60a5b8',
  green:    '#22C55E',
  red:      '#EF4444',
  orange:   '#FB923C',   // orange principal
  rouge:    '#EF4444',
  vert:     '#22C55E',
  bleu:     '#38BDF8',
};

export const SPACING = { xs:4, sm:8, md:12, lg:16, xl:24 };
export const RADIUS  = { sm:6, md:10, lg:14, xl:20 };
export const FONT    = { regular:'400', medium:'500', bold:'700' };

export function getColorForItem(couleur) {
  switch (couleur) {
    case 'rouge': return COLORS.rouge;
    case 'vert':  return COLORS.vert;
    case 'bleu':  return COLORS.bleu;
    default:      return COLORS.textMuted;
  }
}
