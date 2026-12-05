import { DarkTheme, type Theme } from '@react-navigation/native';
import { StyleSheet } from 'react-native';

export const colors = {
  background: '#0b0f19',
  paper: '#0d1526',
  recessed: '#070c17',
  panel: '#151b28',
  panelAlt: '#1f2e52',
  ink: '#f1eaff',
  inkSoft: '#b9aee0',
  muted: '#94a3b8',
  border: '#2a3548',
  accent: '#7c5cff',
  accentSoft: '#a68bff',
  accentStrong: '#5b3df0',
  white: '#ffffff',
  mint: '#45e0a8',
  coral: '#ff6fa5',
  violetTint: 'rgba(124, 92, 255, 0.14)',
  coralTint: 'rgba(255, 111, 165, 0.10)',
  blockShadow: 'rgba(124, 92, 255, 0.12)',
};

export const typefaces = {
  display: 'PressStart2P',
  body: 'InterRegular',
  semibold: 'InterSemiBold',
};

export const layout = {
  gutter: 24,
  maxWidth: 520,
  panelRadius: 10,
  controlRadius: 8,
  touchTarget: 48,
};

export const type = StyleSheet.create({
  title: {
    fontFamily: typefaces.semibold,
    fontSize: 28,
    lineHeight: 36,
    color: colors.ink,
  },
  section: {
    fontFamily: typefaces.semibold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  pixel: {
    fontFamily: typefaces.display,
    fontSize: 10,
    lineHeight: 16,
    color: colors.ink,
  },
  body: {
    fontFamily: typefaces.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.ink,
  },
  label: {
    fontFamily: typefaces.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  caption: {
    fontFamily: typefaces.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
  },
});

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accentSoft,
    background: colors.background,
    card: colors.panel,
    text: colors.ink,
    border: colors.border,
  },
};