import React, { useEffect, useId, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  ClipPath,
  Defs,
  G,
  Line,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  LinearGradient as SvgLinearGradient,
} from 'react-native-svg';
import { FontFamily, Radius, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';

/**
 * Konstanta animasi pertumbuhan batang cairan.
 * - `durationMs`: durasi tumbuh tiap batang (350-450 ms, tanpa overshoot).
 * - `staggerMs`: jeda berurutan antar batang.
 */
export const BAR_ANIMATION = {
  durationMs: 400,
  staggerMs: 30,
} as const;

const TRACK_HEIGHT = 138;

export interface TrendBarPoint {
  hour: string;
  axisLabel: string;
  pct: number;
  level: 'Sepi' | 'Sedang' | 'Ramai';
  isCurrent: boolean;
}

interface LiquidGlassBarChartProps {
  points: TrendBarPoint[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  animationKey: string;
}

interface LiquidBarColumnProps {
  point: TrendBarPoint;
  index: number;
  totalCount: number;
  barWidth: number;
  isSelected: boolean;
  showAxisLabel: boolean;
  animationKey: string;
  reducedMotion: boolean;
  onPress: () => void;
}

function LiquidBarColumn({
  point,
  index,
  barWidth,
  isSelected,
  showAxisLabel,
  animationKey,
  reducedMotion,
  onPress,
}: LiquidBarColumnProps) {
  const { palette } = useApp();
  const trendGlass = palette.trendGlass;
  const uid = useId().replace(/:/g, '');

  const fillHeight = Math.max(
    barWidth,
    Math.min(TRACK_HEIGHT, Math.round((point.pct / 100) * TRACK_HEIGHT))
  );
  const translateY = useSharedValue(reducedMotion ? 0 : fillHeight);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(translateY);
      translateY.value = 0;
      return;
    }

    translateY.value = fillHeight;
    translateY.value = withDelay(
      index * BAR_ANIMATION.staggerMs,
      withTiming(0, {
        duration: BAR_ANIMATION.durationMs,
        easing: Easing.out(Easing.cubic),
      })
    );

    return () => {
      cancelAnimation(translateY);
    };
  }, [animationKey, fillHeight, index, reducedMotion, translateY]);

  const liquidAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const [topColor, bottomColor] = point.isCurrent
    ? [trendGlass.currentTop, trendGlass.currentBottom]
    : point.level === 'Ramai'
      ? trendGlass.tones.full
      : point.level === 'Sedang'
        ? trendGlass.tones.warning
        : trendGlass.tones.available;

  const radius = barWidth / 2;
  const sheenX = Math.max(2.2, barWidth * 0.2);
  const meniscusY = Math.max(2, radius * 0.48);
  const meniscusEndX = Math.max(barWidth - 2.5, 4);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`Pukul ${point.hour}, ${point.level}, keterisian ${point.pct} persen${point.isCurrent ? ', jam sekarang' : ''}`}
      style={styles.barColumn}
    >
      {/* Floating glass percentage bubble with small pointer tail */}
      {isSelected ? (
        <View pointerEvents="none" style={styles.bubbleWrap}>
          <View
            style={[
              styles.glassBubble,
              {
                backgroundColor: trendGlass.bubbleBg,
                borderColor: trendGlass.bubbleBorder,
              },
            ]}
          >
            <Text style={[styles.bubbleText, { color: trendGlass.bubbleText }]}>
              {point.pct}%
            </Text>
          </View>
          <Svg width={10} height={5} viewBox="0 0 10 5" style={styles.bubbleTail}>
            <Polygon
              points="0,0 10,0 5,5"
              fill={trendGlass.bubbleBg}
              stroke={trendGlass.bubbleBorder}
              strokeWidth={0.8}
            />
          </Svg>
        </View>
      ) : null}

      <View
        style={[
          styles.trackSlot,
          { width: barWidth + 12, height: TRACK_HEIGHT },
        ]}
      >
        {/* Soft orange outer glow for current-hour bar */}
        {point.isCurrent ? (
          <Svg
            pointerEvents="none"
            width={barWidth + 14}
            height={TRACK_HEIGHT + 12}
            viewBox={`0 0 ${barWidth + 14} ${TRACK_HEIGHT + 12}`}
            style={styles.currentGlowSvg}
          >
            <Defs>
              <RadialGradient id={`glow-${uid}`} cx="50%" cy="62%" r="54%">
                <Stop
                  offset="0%"
                  stopColor={trendGlass.currentTop}
                  stopOpacity={0.36}
                />
                <Stop
                  offset="100%"
                  stopColor={trendGlass.currentTop}
                  stopOpacity={0}
                />
              </RadialGradient>
            </Defs>
            <Rect
              x={0}
              y={0}
              width={barWidth + 14}
              height={TRACK_HEIGHT + 12}
              rx={(barWidth + 14) / 2}
              fill={`url(#glow-${uid})`}
            />
          </Svg>
        ) : null}

        {/* Glass capsule tube */}
        <View
          style={[
            styles.capsuleClip,
            {
              width: barWidth,
              height: TRACK_HEIGHT,
              borderRadius: radius,
            },
          ]}
        >
          {/* Animated liquid fill clipped inside capsule */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.liquidWrap,
              { width: barWidth, height: fillHeight },
              liquidAnimStyle,
            ]}
          >
            <Svg
              width={barWidth}
              height={fillHeight}
              viewBox={`0 0 ${barWidth} ${fillHeight}`}
            >
              <Defs>
                <SvgLinearGradient
                  id={`liq-${uid}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <Stop offset="0%" stopColor={topColor} stopOpacity={0.96} />
                  <Stop
                    offset="100%"
                    stopColor={bottomColor}
                    stopOpacity={0.92}
                  />
                </SvgLinearGradient>
                <ClipPath id={`liqClip-${uid}`}>
                  <Rect
                    x={0}
                    y={0}
                    width={barWidth}
                    height={fillHeight}
                    rx={radius}
                    ry={radius}
                  />
                </ClipPath>
              </Defs>

              <G clipPath={`url(#liqClip-${uid})`}>
                <Rect
                  x={0}
                  y={0}
                  width={barWidth}
                  height={fillHeight}
                  fill={`url(#liq-${uid})`}
                />
                {/* Left vertical specular highlight */}
                <Line
                  x1={sheenX}
                  y1={radius * 0.6}
                  x2={sheenX}
                  y2={Math.max(radius * 0.6, fillHeight - radius * 0.5)}
                  stroke={trendGlass.liquidSheenLeft}
                  strokeWidth={1.3}
                  strokeLinecap="round"
                />
                {/* Curved top liquid meniscus */}
                <Path
                  d={`M 2.5 ${meniscusY + 1.2} Q ${barWidth / 2} ${Math.max(0.6, meniscusY - 1.4)} ${meniscusEndX} ${meniscusY + 1.2}`}
                  fill="none"
                  stroke={trendGlass.liquidMeniscus}
                  strokeWidth={1.2}
                  strokeLinecap="round"
                />
              </G>
            </Svg>
          </Animated.View>

          {/* Transparent glass tube track overlay (fill, inner shadow, hairline border, top sheen) */}
          <Svg
            pointerEvents="none"
            width={barWidth}
            height={TRACK_HEIGHT}
            viewBox={`0 0 ${barWidth} ${TRACK_HEIGHT}`}
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <SvgLinearGradient
                id={`trk-${uid}`}
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >
                <Stop
                  offset="0%"
                  stopColor={trendGlass.trackInnerShadow}
                  stopOpacity={1}
                />
                <Stop
                  offset="35%"
                  stopColor={trendGlass.trackFill}
                  stopOpacity={1}
                />
                <Stop
                  offset="100%"
                  stopColor={trendGlass.trackFill}
                  stopOpacity={1}
                />
              </SvgLinearGradient>
            </Defs>
            <Rect
              x={0.5}
              y={0.5}
              width={barWidth - 1}
              height={TRACK_HEIGHT - 1}
              rx={radius}
              ry={radius}
              fill={`url(#trk-${uid})`}
              stroke={
                point.isCurrent
                  ? trendGlass.currentTop
                  : trendGlass.trackBorder
              }
              strokeOpacity={point.isCurrent ? 0.55 : 1}
              strokeWidth={1}
            />
            {/* Top capsule rim specular highlight */}
            <Path
              d={`M ${Math.max(3, radius * 0.45)} 1.6 Q ${barWidth / 2} 0.8 ${barWidth - Math.max(3, radius * 0.45)} 1.6`}
              fill="none"
              stroke={trendGlass.trackTopHighlight}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          </Svg>
        </View>
      </View>

      <Text
        numberOfLines={1}
        style={[
          styles.axisText,
          {
            color:
              point.isCurrent || isSelected
                ? palette.primary
                : palette.onSurfaceVariant,
            fontFamily:
              point.isCurrent || isSelected
                ? FontFamily.bold
                : FontFamily.medium,
            opacity: showAxisLabel ? 1 : 0,
          },
        ]}
      >
        {showAxisLabel ? point.axisLabel : ''}
      </Text>
    </Pressable>
  );
}

export function LiquidGlassBarChart({
  points,
  selectedIndex,
  onSelectIndex,
  animationKey,
}: LiquidGlassBarChartProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [containerWidth, setContainerWidth] = useState(0);

  const count = Math.max(1, points.length);
  const availableW = containerWidth > 0 ? containerWidth : 300;
  const minGap = count > 10 ? 4 : 8;
  const computedBarWidth = Math.max(
    10,
    Math.min(18, Math.floor((availableW - (count - 1) * minGap) / count))
  );

  return (
    <View
      style={styles.barsWrap}
      onLayout={(e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        if (w > 0 && w !== containerWidth) setContainerWidth(w);
      }}
    >
      {points.map((point, idx) => {
        const isSelected = idx === selectedIndex;
        const showAxisLabel =
          count <= 10 || idx % 2 === 0 || point.isCurrent || isSelected;

        return (
          <LiquidBarColumn
            key={point.hour}
            point={point}
            index={idx}
            totalCount={count}
            barWidth={computedBarWidth}
            isSelected={isSelected}
            showAxisLabel={showAxisLabel}
            animationKey={animationKey}
            reducedMotion={reducedMotion}
            onPress={() => onSelectIndex(idx)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barsWrap: {
    height: 196,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingTop: 32,
  },
  barColumn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    position: 'relative',
  },
  bubbleWrap: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    zIndex: 4,
  },
  glassBubble: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  bubbleText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  bubbleTail: {
    marginTop: -1,
  },
  trackSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  currentGlowSvg: {
    position: 'absolute',
    top: -6,
  },
  capsuleClip: {
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  liquidWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  axisText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
