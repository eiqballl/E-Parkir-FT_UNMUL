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
    size: 290,
    top: '39%' as DimensionValue,
    left: '19%' as DimensionValue,
    dx: 10,
    dy: -12,
    cycleMsX: 9200,
    cycleMsY: 11400,
    delayMs: 0,
  },
  {
    id: 'orbGrad2',
    size: 260,
    top: '50%' as DimensionValue,
    left: '84%' as DimensionValue,
    dx: -12,
    dy: 10,
    cycleMsX: 12000,
    cycleMsY: 8800,
    delayMs: 700,
  },
  {
    id: 'orbGrad3',
    size: 220,
    top: '67%' as DimensionValue,
    left: '26%' as DimensionValue,
    dx: 9,
    dy: 11,
    cycleMsX: 13600,
    cycleMsY: 10200,
    delayMs: 1400,
  },
  {
    id: 'orbGrad4',
    size: 190,
    top: '73%' as DimensionValue,
    left: '73%' as DimensionValue,
    dx: -8,
    dy: -9,
    cycleMsX: 10400,
    cycleMsY: 13200,
    delayMs: 2100,
  },
] as const;

export function OrangeWaveBackground() {
  const { isDark, palette } = useApp();
  const { orbColors, orbOpacities } = palette.loginGlass;
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Soft radial orange light orbs behind the login glass card */}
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

      {/* Top glossy orange multi-layered wave */}
      <Svg
        width="100%"
        height={290}
        viewBox="0 0 400 290"
        preserveAspectRatio="none"
        style={styles.topWave}
      >
        <Defs>
          <SvgGradient id="waveGradMain" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={isDark ? '#E85315' : '#FF844B'} />
            <Stop offset="55%" stopColor={isDark ? '#C94602' : '#F46224'} />
            <Stop offset="100%" stopColor={isDark ? '#8C2D03' : '#D14A06'} />
          </SvgGradient>
          <SvgGradient id="waveGradSoft" x1="0" y1="0" x2="1" y2="0.8">
            <Stop
              offset="0%"
              stopColor={isDark ? '#FF7A3D' : '#FFA070'}
              stopOpacity={isDark ? '0.22' : '0.35'}
            />
            <Stop
              offset="100%"
              stopColor={isDark ? '#D14A06' : '#F46224'}
              stopOpacity={isDark ? '0.12' : '0.18'}
            />
          </SvgGradient>
        </Defs>

        {/* Soft trailing wave layer */}
        <Path
          d="M0,0 L400,0 L400,222 C330,275 235,205 145,244 C72,276 28,255 0,235 Z"
          fill="url(#waveGradSoft)"
        />
        {/* Primary glossy orange wave */}
        <Path
          d="M0,0 L400,0 L400,192 C318,242 230,175 135,214 C65,242 25,222 0,204 Z"
          fill="url(#waveGradMain)"
        />
      </Svg>

      {/* Subtle bottom-right warm wave accent */}
      <Svg
        width="100%"
        height={130}
        viewBox="0 0 400 130"
        preserveAspectRatio="none"
        style={styles.bottomWave}
      >
        <Defs>
          <SvgGradient id="waveGradBottom" x1="0" y1="0" x2="1" y2="1">
            <Stop
              offset="0%"
              stopColor={isDark ? '#F46224' : '#FF9E6D'}
              stopOpacity={isDark ? '0.10' : '0.16'}
            />
            <Stop
              offset="100%"
              stopColor={isDark ? '#B93C08' : '#F46224'}
              stopOpacity={isDark ? '0.18' : '0.24'}
            />
          </SvgGradient>
        </Defs>
        <Path
          d="M0,130 L400,130 L400,32 C310,6 245,86 135,72 C62,62 22,95 0,115 Z"
          fill="url(#waveGradBottom)"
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
