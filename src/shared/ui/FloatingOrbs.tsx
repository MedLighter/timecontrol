import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { colors } from '../config/theme';

const STARS = [
  { top: '12%', left: '18%', size: 2 },
  { top: '28%', left: '72%', size: 1.5 },
  { top: '48%', left: '8%', size: 2 },
  { top: '62%', left: '84%', size: 1.5 },
  { top: '78%', left: '42%', size: 2 },
  { top: '22%', left: '52%', size: 1 },
] as const;

export function FloatingOrbs() {
  const driftA = useRef(new Animated.Value(0)).current;
  const driftB = useRef(new Animated.Value(0)).current;
  const driftC = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const ringSpin = useRef(new Animated.Value(0)).current;
  const starTwinkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopA = Animated.loop(
      Animated.sequence([
        Animated.timing(driftA, { toValue: 1, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(driftA, { toValue: 0, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const loopB = Animated.loop(
      Animated.sequence([
        Animated.timing(driftB, { toValue: 1, duration: 6800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(driftB, { toValue: 0, duration: 6800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const loopC = Animated.loop(
      Animated.sequence([
        Animated.timing(driftC, { toValue: 1, duration: 8200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(driftC, { toValue: 0, duration: 8200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const spinLoop = Animated.loop(
      Animated.timing(ringSpin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: true }),
    );
    const twinkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starTwinkle, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(starTwinkle, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );

    loopA.start();
    loopB.start();
    loopC.start();
    pulseLoop.start();
    spinLoop.start();
    twinkleLoop.start();

    return () => {
      loopA.stop();
      loopB.stop();
      loopC.stop();
      pulseLoop.stop();
      spinLoop.stop();
      twinkleLoop.stop();
    };
  }, [driftA, driftB, driftC, pulse, ringSpin, starTwinkle]);

  const ringRotation = ringSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {STARS.map((star, index) => (
        <Animated.View
          key={index}
          style={[
            styles.star,
            {
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              opacity: starTwinkle.interpolate({
                inputRange: [0, 1],
                outputRange: [0.18 + (index % 3) * 0.08, 0.45 + (index % 2) * 0.15],
              }),
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.planetWrap,
          styles.planetSun,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0.38] }),
            transform: [
              { translateY: driftA.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) },
              { translateX: driftA.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) },
              { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
            ],
          },
        ]}
      >
        <View style={styles.sunHalo} />
        <View style={styles.sunCore} />
      </Animated.View>

      <Animated.View
        style={[
          styles.planetWrap,
          styles.planetGas,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.14, 0.26] }),
            transform: [
              { translateY: driftB.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) },
              { translateX: driftB.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) },
              { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1.02, 0.96] }) },
            ],
          },
        ]}
      >
        <Animated.View style={[styles.gasRing, { transform: [{ rotate: ringRotation }] }]} />
        <View style={styles.gasCore} />
      </Animated.View>

      <Animated.View
        style={[
          styles.planetWrap,
          styles.planetMoon,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.2] }),
            transform: [
              { translateY: driftC.interpolate({ inputRange: [0, 1], outputRange: [0, 18] }) },
              { translateX: driftC.interpolate({ inputRange: [0, 1], outputRange: [0, 26] }) },
              { scale: driftC.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.02] }) },
            ],
          },
        ]}
      >
        <View style={styles.moonCore} />
      </Animated.View>

      <Animated.View
        style={[
          styles.orbitTrail,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.14] }),
            transform: [{ rotate: ringRotation }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#E8EEFF',
  },
  planetWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planetSun: {
    width: 220,
    height: 220,
    top: -42,
    right: -90,
  },
  sunHalo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.18)',
    backgroundColor: 'rgba(77,141,255,0.08)',
  },
  sunCore: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.accent,
  },
  planetGas: {
    width: 200,
    height: 200,
    left: -90,
    bottom: 120,
  },
  gasRing: {
    position: 'absolute',
    width: 190,
    height: 52,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(124,92,255,0.22)',
  },
  gasCore: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.accent2,
  },
  planetMoon: {
    width: 120,
    height: 120,
    right: 36,
    bottom: 210,
  },
  moonCore: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.success,
    borderWidth: 1,
    borderColor: 'rgba(180,255,220,0.2)',
  },
  orbitTrail: {
    position: 'absolute',
    top: '18%',
    left: '10%',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.08)',
    borderStyle: 'dashed',
  },
});