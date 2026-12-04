import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { useApp } from '../context/AppContext';

export function OrangeWaveBackground() {
  const { isDark } = useApp();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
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
