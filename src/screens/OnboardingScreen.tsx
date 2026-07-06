import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppState } from '../features/app/appContext';
import { colors, radius, spacing, typography } from '../shared/config/theme';
import { GlassCard } from '../shared/ui/GlassCard';
import { PrimaryButton } from '../shared/ui/PrimaryButton';
import { ScreenLayout } from '../shared/ui/ScreenLayout';

const slides = [
  {
    eyebrow: 'Контроль дня',
    title: 'Ты не управляешь тем, что не видишь.',
    description: 'Приложение покажет, куда реально уходит твой день, без длинных таблиц и сложных ритуалов.',
  },
  {
    eyebrow: 'Каждые 30 минут',
    title: 'Короткая отметка вместо провала на полдня.',
    description: 'Один выбор, одна заметка, и слот закрыт. Чем меньше трения, тем выше шанс не слиться.',
  },
  {
    eyebrow: 'Цель',
    title: 'День без потерянных часов.',
    description: 'Если пропадешь, приложение дожмет напоминанием. Если игнорировать слишком долго, слот уйдет в lost.',
  },
];

export function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const { finishOnboarding } = useAppState();
  const insets = useSafeAreaInsets();
  const slide = slides[index];
  const isLast = index === slides.length - 1;

  const orbit = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const cardFloat = useRef(new Animated.Value(0)).current;
  const slideProgress = useRef(new Animated.Value(1)).current;
  const buttonReveal = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const orbitLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(orbit, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(orbit, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 18000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(cardFloat, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(cardFloat, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    orbitLoop.start();
    spinLoop.start();
    floatLoop.start();
    glowLoop.start();

    return () => {
      orbitLoop.stop();
      spinLoop.stop();
      floatLoop.stop();
      glowLoop.stop();
    };
  }, [cardFloat, glowPulse, orbit, spin]);

  useEffect(() => {
    slideProgress.setValue(0);
    Animated.spring(slideProgress, {
      toValue: 1,
      damping: 16,
      stiffness: 180,
      mass: 0.85,
      useNativeDriver: true,
    }).start();
  }, [index, slideProgress]);

  useEffect(() => {
    Animated.spring(buttonReveal, {
      toValue: 1,
      damping: 18,
      stiffness: 160,
      mass: 0.9,
      delay: 180,
      useNativeDriver: true,
    }).start();
  }, [buttonReveal]);

  const handleNext = () => {
    if (isLast) {
      void finishOnboarding();
      return;
    }

    Animated.timing(slideProgress, {
      toValue: 0,
      duration: 180,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        return;
      }
      setIndex((value) => value + 1);
    });
  };

  const spinRotation = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const reverseSpin = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  return (
    <ScreenLayout scroll={false} bottomPadding={0}>
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.hero,
            {
              opacity: slideProgress,
              transform: [
                {
                  translateX: slideProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [28, 0],
                  }),
                },
                {
                  translateY: slideProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.Text
            style={[
              styles.kicker,
              {
                opacity: glowPulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.72, 1],
                }),
              },
            ]}
          >
            {slide.eyebrow}
          </Animated.Text>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </Animated.View>

        <Animated.View
          style={{
            transform: [
              {
                translateY: cardFloat.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -10],
                }),
              },
              {
                scale: slideProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.94, 1],
                }),
              },
            ],
          }}
        >
          <GlassCard style={styles.card}>
            <View style={styles.orbit}>
              <Animated.View
                style={[
                  styles.orbitGlow,
                  {
                    opacity: glowPulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.18, 0.42],
                    }),
                    transform: [
                      {
                        scale: glowPulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.92, 1.12],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitRingOuter,
                  {
                    transform: [{ rotate: spinRotation }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitRing,
                  {
                    transform: [
                      { rotate: reverseSpin },
                      { scale: orbit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitCore,
                  {
                    transform: [
                      { scale: orbit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitSatellite,
                  styles.satelliteOne,
                  {
                    transform: [
                      { rotate: spinRotation },
                      { translateX: 92 },
                      { rotate: reverseSpin },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitSatellite,
                  styles.satelliteTwo,
                  {
                    transform: [
                      { rotate: reverseSpin },
                      { translateX: 78 },
                      { rotate: spinRotation },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitDot,
                  styles.dotTop,
                  {
                    transform: [{ translateY: orbit.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitDot,
                  styles.dotRight,
                  {
                    transform: [{ translateX: orbit.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitDot,
                  styles.dotBottom,
                  {
                    transform: [{ translateY: orbit.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) }],
                  },
                ]}
              />
            </View>
            <View style={styles.progressRow}>
              {slides.map((item, current) => (
                <ProgressDot key={item.title} active={current === index} />
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(insets.bottom, 18) + spacing.sm,
              opacity: buttonReveal,
              transform: [
                {
                  translateY: buttonReveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [36, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.View
            style={{
              transform: [
                {
                  scale: isLast
                    ? glowPulse.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.02],
                      })
                    : 1,
                },
              ],
            }}
          >
            <PrimaryButton title={isLast ? 'Начать' : 'Дальше'} onPress={handleNext} />
          </Animated.View>
        </Animated.View>
      </View>
    </ScreenLayout>
  );
}

type ProgressDotProps = {
  active: boolean;
};

function ProgressDot({ active }: ProgressDotProps) {
  const width = useRef(new Animated.Value(active ? 28 : 10)).current;
  const opacity = useRef(new Animated.Value(active ? 1 : 0.45)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(width, {
        toValue: active ? 28 : 10,
        damping: 14,
        stiffness: 220,
        mass: 0.7,
        useNativeDriver: false,
      }),
      Animated.timing(opacity, {
        toValue: active ? 1 : 0.45,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [active, opacity, width]);

  return (
    <Animated.View
      style={[
        styles.progressDot,
        active && styles.progressDotActive,
        {
          width,
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing.xl,
  },
  hero: {
    gap: spacing.md,
  },
  kicker: {
    color: colors.accent,
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.textPrimary,
    ...typography.hero,
  },
  description: {
    color: colors.textSecondary,
    ...typography.body,
    maxWidth: 320,
  },
  card: {
    marginTop: spacing.xl,
  },
  orbit: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.accent,
  },
  orbitCore: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.accent,
  },
  orbitRingOuter: {
    position: 'absolute',
    width: 252,
    height: 252,
    borderRadius: 126,
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.12)',
    borderStyle: 'dashed',
  },
  orbitRing: {
    position: 'absolute',
    width: 232,
    height: 232,
    borderRadius: 116,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orbitSatellite: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accent2,
  },
  satelliteOne: {
    backgroundColor: colors.accent,
  },
  satelliteTwo: {
    backgroundColor: colors.success,
  },
  orbitDot: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent2,
  },
  dotTop: {
    top: 26,
  },
  dotRight: {
    right: 38,
  },
  dotBottom: {
    bottom: 26,
    backgroundColor: colors.success,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    alignItems: 'center',
    minHeight: 12,
  },
  progressDot: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  progressDotActive: {
    backgroundColor: colors.accent,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});