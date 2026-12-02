import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme.js';
import { t } from '../i18n.js';

export function Button({ label, onPress, variant = 'primary', disabled, style, small }) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        primary ? styles.btnPrimary : styles.btnGhost,
        pressed && !disabled && { transform: [{ scale: 0.97 }], opacity: 0.9 },
        disabled && { opacity: 0.35 },
        style,
      ]}
    >
      <Text style={[styles.btnText, small && styles.btnTextSmall, primary ? styles.btnTextPrimary : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const STAR_PATH =
  'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';

export function Star({ filled, size = 18 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={STAR_PATH}
        fill={filled ? colors.star : colors.starEmpty}
        stroke={filled ? colors.star : colors.starEmpty}
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Stars({ count, size = 14, gap = 2 }) {
  return (
    <View style={{ flexDirection: 'row', gap }}>
      {[0, 1, 2].map((i) => (
        <Star key={i} filled={i < count} size={size} />
      ))}
    </View>
  );
}

export function Header({ title, onBack, right }) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        hitSlop={14}
        accessibilityRole="button"
        accessibilityLabel={t('back')}
        style={styles.backBtn}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path d="M15 5l-7 7 7 7" stroke={colors.text} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSmall: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 12 },
  btnPrimary: { backgroundColor: colors.accent },
  btnGhost: { backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.border },
  btnText: { color: colors.text, fontSize: 17, fontWeight: '700' },
  btnTextSmall: { fontSize: 15 },
  btnTextPrimary: { color: colors.bg },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  headerRight: { width: 44, alignItems: 'flex-end' },
});
