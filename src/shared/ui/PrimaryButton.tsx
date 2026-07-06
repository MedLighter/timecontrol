import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../config/theme';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
};

export function PrimaryButton({ title, onPress, disabled, danger = false }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      damping: 16,
      stiffness: 320,
      mass: 0.7,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => !disabled && animateTo(0.96)}
      onPressOut={() => !disabled && animateTo(1)}
    >
      <Animated.View
        style={[
          styles.button,
          danger ? styles.danger : styles.primary,
          disabled && styles.disabled,
          { transform: [{ scale }] },
        ]}
      >
        {!danger && !disabled ? <View pointerEvents="none" style={styles.glowOrb} /> : null}
        <Text style={styles.label}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  primary: {
    backgroundColor: colors.accent,
    borderWidth: 1,
    borderColor: 'rgba(200,220,255,0.25)',
    ...shadows.glow,
  },
  glowOrb: {
    position: 'absolute',
    top: -18,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  danger: {
    backgroundColor: colors.danger,
  },
  disabled: {
    opacity: 0.55,
    backgroundColor: colors.surfaceMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  label: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
});