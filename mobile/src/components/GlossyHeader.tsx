import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spacing } from '../constants/theme';

interface GlossyHeaderProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function GlossyHeader({ children, style }: GlossyHeaderProps) {
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top + 12, 20);

  return (
    <View style={[styles.header, { paddingTop: topPadding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
  },
});
