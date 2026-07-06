import { StyleSheet, Text, View } from 'react-native';

import { slotStatusMeta } from '../lib/slotLabels';
import { radius, typography } from '../config/theme';
import type { SlotStatus } from '../types/models';

type Props = {
  status: SlotStatus;
};

export function StatusPill({ status }: Props) {
  const meta = slotStatusMeta[status];

  return (
    <View style={[styles.pill, { backgroundColor: meta.backgroundColor }]}>
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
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