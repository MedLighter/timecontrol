import { useEffect, useRef } from 'react';
import { Animated, Easing, type ViewProps } from 'react-native';

type Props = ViewProps & {
  delay?: number;
  duration?: number;
  translateY?: number;
  scaleFrom?: number;
};

export function FadeInView({
  children,
  style,
  delay = 0,
  duration = 420,
  translateY = 18,
  scaleFrom = 0.98,
  ...rest
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(translateY)).current;
  const scale = useRef(new Animated.Value(scaleFrom)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(offset, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.back(1.1)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, duration, offset, opacity, scale]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY: offset }, { scale }],
        },
      ]}
      {...rest}
    >
      {children}
    </Animated.View>
  );
}
