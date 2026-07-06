import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, shadows } from '../config/theme';
import { CosmicStars } from './CosmicStars';

type Props = ViewProps & {
  onPress?: () => void;
  compact?: boolean;
};

export function GlassCard({ children, style, onPress, compact = false, ...rest }: Props) {
  const content = (
    <BlurView intensity={28} tint="dark" style={[styles.card, style]} {...rest}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(130,180,255,0.14)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cosmicSheen}
      />
      <CosmicStars compact={compact} />
      <View style={[styles.inner, compact && styles.innerCompact]}>{children}</View>
    </BlurView>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.orbit,
    backgroundColor: 'rgba(16,21,31,0.75)',
    ...shadows.soft,
  },
  cosmicSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
  },
  inner: {
    padding: 18,
    gap: 12,
  },
  innerCompact: {
    padding: 12,
    gap: 6,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
});