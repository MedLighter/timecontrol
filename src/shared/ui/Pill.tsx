import { StyleSheet, Text, View } from 'react-native';

import { radius, typography } from '../config/theme';

type Props = {
  label: string;
  color: string;
  backgroundColor: string;
};

export function Pill({ label, color, backgroundColor }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  text: {
    ...typography.caption,
    fontWeight: '700',
  },
});