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
import { Radius, Spacing, TouchTarget } from '../constants/theme';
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

export function AreaListSkeleton({ count = 3 }: { count?: number }) {
  const { isDark, palette } = useApp();
  const safeCount = Math.max(1, Math.min(6, count || 3));

  return (
    <View
      accessible
      accessibilityLabel="Memuat data area parkir"
      accessibilityState={{ busy: true }}
      style={styles.areaList}
    >
      {Array.from({ length: safeCount }, (_, idx) => (
        <View
          key={idx}
          style={[
            styles.areaRowCard,
            {
              backgroundColor: isDark
                ? palette.cardSurfaceTop
                : palette.rowGlass.bg,
              borderColor: isDark
                ? palette.cardBorder
                : palette.rowGlass.border,
            },
          ]}
        >
          <ShimmerBlock
            width={44}
            height={44}
            borderRadius={Radius.md}
            style={{ flexShrink: 0 }}
          />
          <View style={styles.areaMiddleCol}>
            <ShimmerBlock width={112} height={18} borderRadius={6} />
            <ShimmerBlock width={96} height={14} borderRadius={6} />
          </View>
          <View style={styles.areaRightCol}>
            <ShimmerBlock width={88} height={24} borderRadius={Radius.full} />
            <ShimmerBlock width={82} height={24} borderRadius={Radius.full} />
          </View>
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
  areaList: {
    gap: Spacing.md,
  },
  areaRowCard: {
    width: '100%',
    minHeight: TouchTarget.min + 24,
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  areaMiddleCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  areaRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 0,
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
