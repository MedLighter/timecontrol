import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, View, type ScrollViewProps, type ViewProps } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../config/theme';
import { FloatingOrbs } from './FloatingOrbs';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  bottomPadding?: number;
} & ScrollViewProps &
  ViewProps;

export function ScreenLayout({
  children,
  scroll = true,
  bottomPadding,
  style,
  contentContainerStyle,
  ...rest
}: Props) {
  const insets = useSafeAreaInsets();
  const resolvedBottomPadding = bottomPadding ?? 132 + insets.bottom;

  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + spacing.md },
        { paddingBottom: resolvedBottomPadding },
        contentContainerStyle,
      ]}
      {...rest}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.staticContent,
        { paddingTop: insets.top + spacing.md, paddingBottom: resolvedBottomPadding },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundSecondary, colors.backgroundTertiary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <FloatingOrbs />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
        <View style={styles.motionLayer}>{content}</View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  motionLayer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  staticContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
});