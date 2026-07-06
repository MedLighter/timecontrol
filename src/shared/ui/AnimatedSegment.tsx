import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, typography } from '../config/theme';

type Props = {
  label: string;
  active: boolean;
  onPress: () => void;
};

export function AnimatedSegment({ label, active, onPress }: Props) {
  const scale = useRef(new Animated.Value(active ? 1.04 : 1)).current;
  const lift = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: active ? 1.04 : 1,
        damping: 15,
        stiffness: 260,
        mass: 0.7,
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: active ? 1 : 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [active, lift, scale]);

  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.segment,
          active && styles.segmentActive,
          {
            transform: [
              { scale },
              { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
            ],
          },
        ]}
      >
        <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  segmentActive: {
    backgroundColor: 'rgba(77,141,255,0.18)',
    borderColor: colors.accent,
  },
  segmentText: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: colors.textPrimary,
  },
});