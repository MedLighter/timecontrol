import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text } from 'react-native';

type Props = {
  value: number;
  suffix?: string;
  style?: object;
};

export function AnimatedNumber({ value, suffix = '', style }: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    progress.setValue(0);
    const listener = progress.addListener(({ value: current }) => {
      setDisplay(Math.round(current * value));
    });
    Animated.timing(progress, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => progress.removeListener(listener);
  }, [progress, value]);

  return <Text style={style}>{`${display}${suffix}`}</Text>;
}
