import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, type } from '../theme';

const logo = require('../../assets/brand/logo_acadex_dark_nav.webp');
const mark = require('../../assets/brand/acadex-mark.png');
const mountains = require('../../assets/brand/sidebar-mountains.png');

const glyphs = {
  panel: ['1111111', '1000001', '1011101', '1011101', '1000001', '1111111'],
  profile: ['0011100', '0010100', '0011100', '0000000', '0111110', '1100011'],
  arrow: ['0001000', '0001100', '1111110', '0001100', '0001000'],
  back: ['0001000', '0011000', '0111111', '0011000', '0001000'],
  check: ['000001', '000010', '100100', '011000'],
  mail: ['11111111', '11000011', '10100101', '10011001', '10000001', '11111111'],
  lock: ['0011100', '0100010', '0100010', '1111111', '1001001', '1001001', '1111111'],
  eye: ['0011100', '0100010', '1011101', '0100010', '0011100'],
  eyeOff: ['1000000', '0111100', '0100010', '1011101', '0100110', '0011110', '0000001'],
  exit: ['1111000', '1001010', '1000011', '1011111', '1000011', '1001010', '1111000'],
  book: ['0110110', '1001001', '1001001', '1001001', '1001001', '1111111'],
} as const;

export type PixelIconName = keyof typeof glyphs;

export function PixelIcon({
  name,
  color,
  size = 2,
}: {
  name: PixelIconName;
  color: string;
  size?: number;
}) {
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {glyphs[name].map((row, rowIndex) => (
        <View key={rowIndex} style={styles.iconRow}>
          {Array.from(row, (pixel, column) => (
            <View
              key={column}
              style={{ width: size, height: size, backgroundColor: pixel === '1' ? color : 'transparent' }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Acadex" style={styles.brand}>
      <View style={[styles.logoFrame, compact && styles.compactFrame]}>
        <Image
          source={compact ? mark : logo}
          resizeMode="stretch"
          fadeDuration={0}
          accessible={false}
          style={[styles.logo, compact && styles.compactLogo]}
        />
      </View>
      {compact && <Text style={type.pixel}>Acadex</Text>}
    </View>
  );
}

export function NightAtmosphere() {
  return (
    <View
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.atmosphere}
    >
      <Image
        source={mountains}
        resizeMode="cover"
        fadeDuration={0}
        accessible={false}
        style={styles.landscape}
      />
      <View style={styles.atmosphereEdge} />
    </View>
  );
}

export function PixelCard({
  children,
  style,
  accent = false,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accent?: boolean;
}) {
  return (
    <View style={accent && styles.cardShell}>
      {accent && <View style={styles.cardShadow} />}
      <View style={[styles.card, accent && styles.accentCard, style]}>{children}</View>
    </View>
  );
}

type ActionProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'text' | 'danger';
  icon?: 'arrow' | 'back' | 'exit';
  accessibilityRole?: 'button' | 'link';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PixelAction({
  label,
  onPress,
  variant = 'primary',
  icon,
  accessibilityRole = 'button',
  disabled = false,
  style,
}: ActionProps) {
  const color = actionColors[variant];

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        styles[variant],
        style,
        (pressed || disabled) && styles.pressed,
      ]}
    >
      {icon && icon !== 'arrow' && <PixelIcon name={icon} color={color} />}
      <Text style={[type.label, styles.actionLabel, { color }]}>{label}</Text>
      {icon === 'arrow' && <PixelIcon name={icon} color={color} />}
    </Pressable>
  );
}

const actionColors = {
  primary: colors.white,
  text: colors.accentSoft,
  danger: colors.coral,
};

export function ProfileAvatar({
  initials,
  compact = false,
}: {
  initials: string;
  compact?: boolean;
}) {
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.avatar, compact && styles.avatarCompact]}
    >
      <Text style={[type.pixel, styles.initials, compact && styles.initialsCompact]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconRow: { flexDirection: 'row' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoFrame: { width: 80, height: 68, overflow: 'hidden' },
  compactFrame: { width: 32, height: 28 },
  logo: { position: 'absolute', width: 139, height: 93, left: -29, top: -23 },
  compactLogo: { width: 84, height: 56, left: -26, top: -14 },
  atmosphere: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 156,
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    marginHorizontal: 'auto',
    overflow: 'hidden',
  },
  landscape: { position: 'absolute', top: -24, width: '100%', height: 552, opacity: 0.34 },
  atmosphereEdge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 32,
    backgroundColor: 'rgba(11, 15, 25, 0.64)',
  },
  cardShell: { paddingRight: 2, paddingBottom: 2 },
  cardShadow: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 0,
    bottom: 0,
    backgroundColor: colors.blockShadow,
    borderRadius: layout.panelRadius,
  },
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: layout.panelRadius,
    padding: 16,
    gap: 12,
  },
  accentCard: { borderLeftColor: colors.accent, borderLeftWidth: 2 },
  action: {
    minHeight: layout.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: layout.controlRadius,
  },
  primary: {
    minHeight: 52,
    backgroundColor: colors.accentStrong,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  text: {},
  danger: { backgroundColor: colors.coralTint, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.8 },
  actionLabel: { flexShrink: 1, textAlign: 'center' },
  avatar: {
    minWidth: 56,
    minHeight: 56,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violetTint,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: layout.panelRadius,
  },
  avatarCompact: { minWidth: 36, minHeight: 36, padding: 4 },
  initials: { fontSize: 13, lineHeight: 20, color: colors.accentSoft },
  initialsCompact: { fontSize: 9, lineHeight: 16 },
});