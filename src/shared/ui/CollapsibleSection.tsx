import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { colors, radius, spacing, typography } from '../config/theme';
import { GlassCard } from './GlassCard';
import { InfoButton } from './InfoButton';

type Props = ViewProps & {
  title: string;
  subtitle?: string;
  badge?: string;
  infoTitle?: string;
  infoMessage?: string;
  defaultExpanded?: boolean;
  children: React.ReactNode;
};

export function CollapsibleSection({
  title,
  subtitle,
  badge,
  infoTitle,
  infoMessage,
  defaultExpanded = false,
  children,
  style,
  ...rest
}: Props) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotation = useRef(new Animated.Value(defaultExpanded ? 1 : 0)).current;
  const contentOpacity = useRef(new Animated.Value(defaultExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(rotation, {
        toValue: expanded ? 1 : 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: expanded ? 1 : 0,
        duration: expanded ? 260 : 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentOpacity, expanded, rotation]);

  return (
    <GlassCard style={[styles.card, style]} {...rest}>
      <Pressable onPress={() => setExpanded((value) => !value)} style={styles.header}>
        <View style={styles.headerCopy}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {infoTitle && infoMessage ? <InfoButton title={infoTitle} message={infoMessage} /> : null}
            {badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <Animated.Text
          style={[
            styles.chevron,
            {
              transform: [
                {
                  rotate: rotation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            },
          ]}
        >
          ⌄
        </Animated.Text>
      </Pressable>

      {expanded ? (
        <Animated.View style={[styles.content, { opacity: contentOpacity }]}>{children}</Animated.View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  title: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    ...typography.caption,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(77,141,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.12)',
  },
  badgeText: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '600',
  },
  chevron: {
    color: colors.textSecondary,
    fontSize: 18,
    lineHeight: 20,
    width: 24,
    textAlign: 'center',
  },
  content: {
    gap: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});