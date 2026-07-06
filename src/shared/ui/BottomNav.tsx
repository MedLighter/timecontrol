import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppState } from '../../features/app/appContext';
import { colors, radius, shadows, spacing, typography } from '../config/theme';
import { TabPlanetIcon, type TabRouteName } from './TabPlanetIcon';

const STARS = [
  { left: '8%', top: 14, size: 2, opacity: 0.35 },
  { left: '22%', top: 22, size: 1.5, opacity: 0.22 },
  { left: '48%', top: 10, size: 2, opacity: 0.28 },
  { left: '71%', top: 18, size: 1.5, opacity: 0.2 },
  { left: '88%', top: 12, size: 2, opacity: 0.32 },
] as const;

export function BottomNav({ state, descriptors, navigation }: BottomTabBarProps) {
  const { pendingSlot } = useAppState();
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(18)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const orbitPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(float, {
        toValue: 0,
        damping: 18,
        stiffness: 180,
        mass: 0.9,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [float, opacity]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(orbitPulse, {
          toValue: 1,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(orbitPulse, {
          toValue: 0,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [orbitPulse]);

  useEffect(() => {
    if (!barWidth || state.routes.length === 0) {
      return;
    }

    const tabWidth = barWidth / state.routes.length;
    Animated.spring(indicatorX, {
      toValue: state.index * tabWidth,
      damping: 16,
      stiffness: 220,
      mass: 0.85,
      useNativeDriver: true,
    }).start();
  }, [barWidth, indicatorX, state.index, state.routes.length]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          paddingBottom: Math.max(insets.bottom, 16),
          opacity,
          transform: [{ translateY: float }],
        },
      ]}
    >
      <BlurView intensity={38} tint="dark" style={styles.bar}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {STARS.map((star, index) => (
            <View
              key={index}
              style={[
                styles.star,
                {
                  left: star.left,
                  top: star.top,
                  width: star.size,
                  height: star.size,
                  opacity: star.opacity,
                },
              ]}
            />
          ))}
        </View>

        <View
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          onLayout={(event) => setBarWidth(event.nativeEvent.layout.width - 16)}
        >
          {barWidth ? (
            <Animated.View
              style={[
                styles.activeOrbit,
                {
                  width: barWidth / state.routes.length,
                  opacity: orbitPulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
                  transform: [
                    { translateX: indicatorX },
                    { scale: orbitPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }) },
                  ],
                },
              ]}
            />
          ) : null}
        </View>

        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key].options;
          const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : options.title ?? route.name;
          const routeName = route.name as TabRouteName;

          return (
            <TabItem
              key={route.key}
              focused={focused}
              route={routeName}
              label={label}
              showBadge={route.name === 'CheckIn' && !!pendingSlot}
              onPress={() => {
                void Haptics.selectionAsync();
                navigation.navigate(route.name);
              }}
            />
          );
        })}
      </BlurView>
    </Animated.View>
  );
}

type TabItemProps = {
  focused: boolean;
  route: TabRouteName;
  label: string;
  showBadge?: boolean;
  onPress: () => void;
};

function TabItem({ focused, route, label, showBadge = false, onPress }: TabItemProps) {
  const lift = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(lift, {
      toValue: focused ? 1 : 0,
      damping: 15,
      stiffness: 220,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [focused, lift]);

  return (
    <Pressable onPress={onPress} style={styles.item}>
      <Animated.View
        style={[
          styles.itemContent,
          {
            transform: [
              { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
            ],
          },
        ]}
      >
        <View style={styles.iconSlot}>
          <TabPlanetIcon route={route} focused={focused} />
          {showBadge ? <View style={styles.badge} /> : null}
        </View>
        <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.12)',
    backgroundColor: 'rgba(6,10,18,0.9)',
    paddingVertical: 8,
    paddingHorizontal: 8,
    ...shadows.soft,
  },
  star: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#E8EEFF',
  },
  activeOrbit: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(77,141,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.22)',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: radius.pill,
    minHeight: 58,
  },
  itemContent: {
    alignItems: 'center',
    gap: 5,
  },
  iconSlot: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warning,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
  label: {
    color: colors.textMuted,
    ...typography.caption,
    fontSize: 11,
    fontWeight: '600',
  },
  labelActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
});