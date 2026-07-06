import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../config/theme';

type StarSpec = {
  top: `${number}%`;
  left: `${number}%`;
  size: number;
  opacity: number;
};

type Props = {
  compact?: boolean;
  minCount?: number;
  maxCount?: number;
};

const STAR_SIZES = [1.5, 2, 2.5, 3, 3.5, 4] as const;

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function randomInt(min: number, max: number) {
  return Math.floor(randomBetween(min, max + 1));
}

function pickStarSize() {
  return STAR_SIZES[randomInt(0, STAR_SIZES.length - 1)];
}

function generateStars(count: number): StarSpec[] {
  const placed: Array<{ top: number; left: number }> = [];

  return Array.from({ length: count }, () => {
    let top = randomBetween(10, 78);
    let left = randomBetween(8, 90);
    let attempts = 0;

    while (attempts < 12) {
      const tooClose = placed.some((point) => {
        const dx = point.left - left;
        const dy = point.top - top;
        return dx * dx + dy * dy < 180;
      });

      if (!tooClose) {
        break;
      }

      top = randomBetween(10, 78);
      left = randomBetween(8, 90);
      attempts += 1;
    }

    placed.push({ top, left });

    return {
      top: `${top}%`,
      left: `${left}%`,
      size: pickStarSize(),
      opacity: randomBetween(0.16, 0.5),
    };
  });
}

export function CosmicStars({ compact = false, minCount = 3, maxCount = 5 }: Props) {
  const stars = useMemo(() => {
    const count = compact ? randomInt(2, 3) : randomInt(minCount, maxCount);
    return generateStars(count);
  }, [compact, maxCount, minCount]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {stars.map((star, index) => (
        <View
          key={index}
          style={[
            styles.star,
            {
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              opacity: star.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    backgroundColor: colors.star,
  },
});