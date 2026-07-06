import { StyleSheet, View } from 'react-native';

import { colors } from '../config/theme';

export type TabRouteName = 'CheckIn' | 'Today' | 'Analytics' | 'Settings';

type Props = {
  route: TabRouteName;
  focused: boolean;
};

export function TabPlanetIcon({ route, focused }: Props) {
  const dimmed = !focused;

  return (
    <View style={[styles.box, dimmed && styles.boxDimmed]}>
      {route === 'CheckIn' ? <SunIcon active={focused} /> : null}
      {route === 'Today' ? <EarthIcon active={focused} /> : null}
      {route === 'Analytics' ? <RingPlanetIcon active={focused} /> : null}
      {route === 'Settings' ? <MoonIcon active={focused} /> : null}
    </View>
  );
}

function SunIcon({ active }: { active: boolean }) {
  return (
    <View style={styles.sunWrap}>
      <View style={[styles.sunHalo, active && styles.sunHaloActive]} />
      <View style={[styles.sunBody, active && styles.sunBodyActive]} />
    </View>
  );
}

function EarthIcon({ active }: { active: boolean }) {
  return (
    <View style={styles.earthWrap}>
      <View style={[styles.earthBody, active && styles.earthBodyActive]} />
      <View style={[styles.earthMoon, active && styles.earthMoonActive]} />
    </View>
  );
}

function RingPlanetIcon({ active }: { active: boolean }) {
  return (
    <View style={styles.ringWrap}>
      <View style={[styles.ringOrbit, active && styles.ringOrbitActive]} />
      <View style={[styles.ringBody, active && styles.ringBodyActive]} />
    </View>
  );
}

function MoonIcon({ active }: { active: boolean }) {
  return (
    <View style={styles.moonWrap}>
      <View style={[styles.moonBody, active && styles.moonBodyActive]}>
        <View style={styles.moonCraterA} />
        <View style={styles.moonCraterB} />
      </View>
    </View>
  );
}

const PLANET_SIZE = 14;

const styles = StyleSheet.create({
  box: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDimmed: {
    opacity: 0.62,
    transform: [{ scale: 0.94 }],
  },
  sunWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunHalo: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(77,141,255,0.22)',
  },
  sunHaloActive: {
    borderColor: 'rgba(130,180,255,0.55)',
    backgroundColor: 'rgba(77,141,255,0.12)',
  },
  sunBody: {
    width: PLANET_SIZE,
    height: PLANET_SIZE,
    borderRadius: PLANET_SIZE / 2,
    backgroundColor: 'rgba(77,141,255,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.35)',
  },
  sunBodyActive: {
    backgroundColor: colors.accent,
    borderColor: 'rgba(200,220,255,0.7)',
  },
  earthWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  earthBody: {
    width: PLANET_SIZE,
    height: PLANET_SIZE,
    borderRadius: PLANET_SIZE / 2,
    backgroundColor: 'rgba(54,211,153,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(54,211,153,0.35)',
  },
  earthBodyActive: {
    backgroundColor: colors.success,
    borderColor: 'rgba(180,255,220,0.55)',
  },
  earthMoon: {
    position: 'absolute',
    top: 2,
    right: 1,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  earthMoonActive: {
    backgroundColor: 'rgba(245,247,250,0.9)',
    borderColor: 'rgba(255,255,255,0.5)',
  },
  ringWrap: {
    width: 26,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOrbit: {
    position: 'absolute',
    width: 22,
    height: 8,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(124,92,255,0.35)',
    transform: [{ rotate: '-18deg' }],
  },
  ringOrbitActive: {
    borderColor: 'rgba(170,140,255,0.75)',
  },
  ringBody: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(124,92,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(124,92,255,0.4)',
  },
  ringBodyActive: {
    backgroundColor: colors.accent2,
    borderColor: 'rgba(200,180,255,0.6)',
  },
  moonWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moonBody: {
    width: PLANET_SIZE,
    height: PLANET_SIZE,
    borderRadius: PLANET_SIZE / 2,
    backgroundColor: 'rgba(138,147,163,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  moonBodyActive: {
    backgroundColor: 'rgba(200,210,225,0.85)',
    borderColor: 'rgba(255,255,255,0.35)',
  },
  moonCraterA: {
    position: 'absolute',
    top: 4,
    left: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  moonCraterB: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
});