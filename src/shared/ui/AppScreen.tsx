import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import type { RefObject } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../config/theme';
import { FloatingOrbs } from './FloatingOrbs';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  scrollRef?: RefObject<ScrollView | null>;
} & ScrollViewProps &
  ViewProps;

export function AppScreen({ children, scroll = true, scrollRef, style, contentContainerStyle, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const focus = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(focus, {
      toValue: isFocused ? 1 : 0,
      duration: isFocused ? 360 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [focus, isFocused]);

  const content = scroll ? (
    <ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + spacing.md },
        { paddingBottom: 132 + insets.bottom },
        contentContainerStyle,
      ]}
      {...rest}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[styles.staticContent, { paddingTop: insets.top + spacing.md, paddingBottom: 132 + insets.bottom }, style]}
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
        <Animated.View
          style={[
            styles.motionLayer,
            {
              opacity: focus.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }),
              transform: [
                { translateY: focus.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
                { scale: focus.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
              ],
            },
          ]}
        >
          {content}
        </Animated.View>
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