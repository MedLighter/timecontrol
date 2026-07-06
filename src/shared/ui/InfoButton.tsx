import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../config/theme';

const POPOVER_MAX_WIDTH = 280;
const SCREEN_PADDING = 16;
const GAP_ABOVE_ANCHOR = 10;
const ARROW_SIZE = 8;

type Anchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Props = {
  title: string;
  message: string;
};

export function InfoButton({ title, message }: Props) {
  const [visible, setVisible] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [popoverWidth, setPopoverWidth] = useState(POPOVER_MAX_WIDTH);
  const buttonRef = useRef<View>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;
  const lift = useRef(new Animated.Value(8)).current;

  const hide = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 140,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.94,
        duration: 140,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 8,
        duration: 140,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setVisible(false);
        setAnchor(null);
      }
    });
  };

  const show = () => {
    const screenWidth = Dimensions.get('window').width;
    setPopoverWidth(Math.min(POPOVER_MAX_WIDTH, screenWidth - SCREEN_PADDING * 2));

    buttonRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setVisible(true);
    });
  };

  useEffect(() => {
    if (!visible) {
      return;
    }

    opacity.setValue(0);
    scale.setValue(0.94);
    lift.setValue(8);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 16,
        stiffness: 260,
        mass: 0.75,
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [lift, opacity, scale, visible]);

  const toggle = () => {
    void Haptics.selectionAsync();
    if (visible) {
      hide();
      return;
    }
    show();
  };

  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  const anchorCenterX = anchor ? anchor.x + anchor.width / 2 : 0;
  const popoverLeft = anchor
    ? Math.min(
        Math.max(anchorCenterX - popoverWidth / 2, SCREEN_PADDING),
        screenWidth - SCREEN_PADDING - popoverWidth,
      )
    : SCREEN_PADDING;
  const popoverBottom = anchor ? screenHeight - anchor.y + GAP_ABOVE_ANCHOR : 0;
  const arrowLeft = anchor ? anchorCenterX - popoverLeft - ARROW_SIZE : popoverWidth / 2 - ARROW_SIZE;

  return (
    <>
      <Pressable ref={buttonRef} hitSlop={8} onPress={toggle} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
        <Text style={styles.glyph}>!</Text>
      </Pressable>

      <Modal visible={visible} transparent animationType="none" onRequestClose={hide}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={hide} />
          {anchor ? (
            <Animated.View
              style={[
                styles.popoverWrap,
                {
                  bottom: popoverBottom,
                  left: popoverLeft,
                  width: popoverWidth,
                  opacity,
                  transform: [{ scale }, { translateY: lift }],
                },
              ]}
            >
              <BlurView intensity={34} tint="dark" style={styles.popover}>
                <Text style={styles.popoverTitle}>{title}</Text>
                <Text style={styles.popoverMessage}>{message}</Text>
              </BlurView>
              <View style={[styles.arrowBorder, { left: Math.max(12, Math.min(arrowLeft, popoverWidth - 24)) }]} />
              <View style={[styles.arrow, { left: Math.max(12, Math.min(arrowLeft, popoverWidth - 24)) }]} />
            </Animated.View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.28)',
    backgroundColor: 'rgba(77,141,255,0.12)',
  },
  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  glyph: {
    color: colors.accent,
    fontSize: 13,
    lineHeight: 14,
    fontWeight: '800',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 14, 0.18)',
  },
  popoverWrap: {
    position: 'absolute',
    paddingBottom: ARROW_SIZE,
  },
  popover: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(16,21,31,0.9)',
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.soft,
  },
  popoverTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  popoverMessage: {
    color: colors.textSecondary,
    ...typography.caption,
    lineHeight: 18,
  },
  arrowBorder: {
    position: 'absolute',
    bottom: 0,
    width: 0,
    height: 0,
    borderLeftWidth: ARROW_SIZE + 1,
    borderRightWidth: ARROW_SIZE + 1,
    borderTopWidth: ARROW_SIZE + 1,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.border,
  },
  arrow: {
    position: 'absolute',
    bottom: 1,
    width: 0,
    height: 0,
    borderLeftWidth: ARROW_SIZE,
    borderRightWidth: ARROW_SIZE,
    borderTopWidth: ARROW_SIZE,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(16,21,31,0.96)',
  },
});