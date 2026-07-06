import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../config/theme';

type Props = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
};

export function SectionTitle({ title, subtitle, eyebrow }: Props) {
  return (
    <View style={styles.wrap}>
      {eyebrow ? (
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrowStar}>✦</Text>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrowStar: {
    color: colors.star,
    fontSize: 10,
    lineHeight: 12,
    opacity: 0.85,
  },
  eyebrow: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  subtitle: {
    color: colors.textSecondary,
    ...typography.body,
  },
});
