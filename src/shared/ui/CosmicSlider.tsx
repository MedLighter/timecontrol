import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../config/theme';

type Props = {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function snapValue(raw: number, min: number, max: number, step: number) {
  const stepped = Math.round((raw - min) / step) * step + min;
  return clamp(stepped, min, max);
}

export function CosmicSlider({ value, min = 0, max = 10, step = 1, onChange }: Props) {
  const trackWidth = useRef(0);

  const setFromX = (x: number, haptic = false) => {
    if (trackWidth.current <= 0) {
      return;
    }

    const ratio = clamp(x / trackWidth.current, 0, 1);
    const next = snapValue(min + ratio * (max - min), min, max, step);
    if (next === value) {
      return;
    }

    if (haptic) {
      void Haptics.selectionAsync();
    }
    onChange(next);
  };

  const onTrackLayout = (event: LayoutChangeEvent) => {
    trackWidth.current = event.nativeEvent.layout.width;
  };

  const progress = max === min ? 0 : (value - min) / (max - min);

  return (
    <View style={styles.wrap}>
      <Pressable
        onLayout={onTrackLayout}
        onPress={(event) => setFromX(event.nativeEvent.locationX, true)}
        style={styles.track}
      >
        <View style={styles.rail} />
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        <View style={[styles.thumb, { left: `${progress * 100}%` }]} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const THUMB_SIZE = 18;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  track: {
    flex: 1,
    height: 30,
    justifyContent: 'center',
    position: 'relative',
  },
  rail: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 12,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 12,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(77,141,255,0.55)',
  },
  thumb: {
    position: 'absolute',
    top: 6,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    marginLeft: -THUMB_SIZE / 2,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.textPrimary,
    borderWidth: 2,
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  value: {
    minWidth: 24,
    textAlign: 'right',
    color: colors.accent,
    ...typography.body,
    fontWeight: '700',
  },
});