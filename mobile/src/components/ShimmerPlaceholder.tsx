import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Radius, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';

export function ShimmerBlock({
  width = '100%',
  height = 16,
  borderRadius = Radius.md,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useApp();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    if (reducedMotion) return;
    opacity.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.45, { duration: 700, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      )
    );
  }, [opacity, reducedMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: palette.surfaceContainerHighest,
        },
        animStyle,
        style,
      ]}
    />
  );
}

export function AreaGridSkeleton() {
  const { palette } = useApp();
  return (
    <View style={styles.grid}>
      {[0, 1, 2, 3].map((idx) => (
        <View
          key={idx}
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
          ]}
        >
          <View style={styles.row}>
            <ShimmerBlock width={34} height={34} borderRadius={10} />
            <ShimmerBlock width={58} height={22} borderRadius={Radius.full} />
          </View>
          <ShimmerBlock width="75%" height={15} />
          <ShimmerBlock width="45%" height={12} />
          <ShimmerBlock width="55%" height={24} />
          <ShimmerBlock width="100%" height={5} borderRadius={Radius.full} />
        </View>
      ))}
    </View>
  );
}

export function ChartSkeleton() {
  const { palette } = useApp();
  const heights = [38, 86, 94, 68, 52, 74, 44, 28];
  return (
    <View
      style={[
        styles.chartCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.outlineVariant,
        },
      ]}
    >
      <View style={styles.row}>
        <ShimmerBlock width={140} height={20} />
        <ShimmerBlock width={72} height={24} borderRadius={Radius.full} />
      </View>
      <View style={styles.bars}>
        {heights.map((h, i) => (
          <View key={i} style={styles.barCol}>
            <ShimmerBlock width={14} height={h} borderRadius={Radius.full} />
            <ShimmerBlock width={18} height={10} borderRadius={4} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
  },
  card: {
    width: '48.2%',
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  bars: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  barCol: {
    alignItems: 'center',
    gap: 8,
  },
});
