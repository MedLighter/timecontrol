import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../config/theme';

export function SheetHandle() {
  return (
    <View style={styles.wrap}>
      <View style={styles.handle} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingBottom: spacing.sm,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});