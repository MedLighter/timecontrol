import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../config/theme';
import type { ActivityCategory } from '../types/models';

type Props = {
  item: ActivityCategory;
  selected: boolean;
  onPress: () => void;
};

export function ActivityChip({ item, selected, onPress }: Props) {
  const scale = useRef(new Animated.Value(selected ? 1.03 : 1)).current;
  const glow = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: selected ? 1.03 : 1,
        damping: 14,
        stiffness: 240,
        mass: 0.75,
        useNativeDriver: true,
      }),
      Animated.timing(glow, {
        toValue: selected ? 1 : 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [glow, scale, selected]);

  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.chip,
          selected && { borderColor: item.color, backgroundColor: `${item.color}22` },
          {
            transform: [{ scale }],
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glow,
            {
              backgroundColor: `${item.color}33`,
              opacity: glow,
              transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.08] }) }],
            },
          ]}
        />
        <View style={[styles.iconWrap, { backgroundColor: `${item.color}24` }]}>
          <Text style={styles.icon}>{item.icon}</Text>
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.isProductive ? 'Фокус' : 'Фон дня'}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    width: '100%',
    minHeight: 124,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 10,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -18,
    left: '50%',
    marginLeft: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  title: {
    color: colors.textPrimary,
    ...typography.caption,
    fontWeight: '600',
    lineHeight: 16,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 14,
    marginTop: 'auto',
  },
});