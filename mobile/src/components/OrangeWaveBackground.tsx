import React, { useEffect } from 'react';
import { DimensionValue, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { useApp } from '../context/AppContext';

interface FloatingOrbProps {
  id: string;
  size: number;
  top: DimensionValue;
  left: DimensionValue;
  color: string;
  opacity: number;
  dx: number;
  dy: number;
  cycleMsX: number;
  cycleMsY: number;
  delayMs: number;
  reducedMotion: boolean;
}

function FloatingOrb({
  id,
  size,
  top,
  left,
  color,
  opacity,
  dx,
  dy,
  cycleMsX,
  cycleMsY,
  delayMs,
  reducedMotion,
}: FloatingOrbProps) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(tx);
      cancelAnimation(ty);
      tx.value = 0;
      ty.value = 0;
      return;
    }

    tx.value = withDelay(
      delayMs,
      withRepeat(
        withTiming(dx, {
          duration: cycleMsX / 2,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );
    ty.value = withDelay(
      delayMs / 2,
      withRepeat(
        withTiming(dy, {
          duration: cycleMsY / 2,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(tx);
      cancelAnimation(ty);
    };
  }, [reducedMotion, dx, dy, cycleMsX, cycleMsY, delayMs, tx, ty]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
  }));

  const half = size / 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top,
          left,
          width: size,
          height: size,
          marginLeft: -half,
          marginTop: -half,
        },
        animatedStyle,
      ]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={opacity} />
            <Stop
              offset="55%"
              stopColor={color}
              stopOpacity={opacity * 0.42}
            />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={half} cy={half} r={half} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const ORB_LAYOUTS = [
  {
    id: 'orbGrad1',
    size: 190,
    top: '44%' as DimensionValue,
    left: '16%' as DimensionValue,
    dx: 9,
    dy: -10,
    cycleMsX: 9200,
    cycleMsY: 11400,
    delayMs: 0,
  },
  {
    id: 'orbGrad2',
    size: 210,
    top: '56%' as DimensionValue,
    left: '86%' as DimensionValue,
    dx: -11,
    dy: 9,
    cycleMsX: 12000,
    cycleMsY: 8800,
    delayMs: 700,
  },
  {
    id: 'orbGrad3',
    size: 170,
    top: '74%' as DimensionValue,
    left: '26%' as DimensionValue,
    dx: 8,
    dy: 10,
    cycleMsX: 13200,
    cycleMsY: 10200,
    delayMs: 1400,
  },
] as const;

export function OrangeWaveBackground() {
  const { palette } = useApp();
  const {
    waveTopGradient,
    waveBottomColor,
    waveBottomOpacity,
    orbColors,
    orbOpacities,
  } = palette.loginGlass;
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* 3 soft radial orange light orbs behind the login glass card */}
      {ORB_LAYOUTS.map((orb, index) => (
        <FloatingOrb
          key={orb.id}
          id={orb.id}
          size={orb.size}
          top={orb.top}
          left={orb.left}
          color={orbColors[index]}
          opacity={orbOpacities[index]}
          dx={orb.dx}
          dy={orb.dy}
          cycleMsX={orb.cycleMsX}
          cycleMsY={orb.cycleMsY}
          delayMs={orb.delayMs}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Top orange gradient header (~326px) with wavy bottom edge */}
      <Svg
        width="100%"
        height={326}
        viewBox="0 0 400 326"
        preserveAspectRatio="none"
        style={styles.topWave}
      >
        <Defs>
          <SvgGradient id="waveGradMain" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={waveTopGradient[0]} />
            <Stop offset="100%" stopColor={waveTopGradient[1]} />
          </SvgGradient>
        </Defs>

        <Path
          d="M0,0 L400,0 L400,268 C312,326 218,246 116,294 C54,322 20,302 0,286 Z"
          fill="url(#waveGradMain)"
        />
      </Svg>

      {/* Subtle second wave at screen bottom */}
      <Svg
        width="100%"
        height={136}
        viewBox="0 0 400 136"
        preserveAspectRatio="none"
        style={styles.bottomWave}
      >
        <Path
          d="M0,136 L400,136 L400,42 C310,10 232,92 126,74 C56,62 20,96 0,118 Z"
          fill={waveBottomColor}
          fillOpacity={waveBottomOpacity}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  topWave: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomWave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});
