import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Radius, Shadows } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface GlossySurfaceProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
}

export function GlossySurface({
  children,
  style,
  radius = Radius.xl,
}: GlossySurfaceProps) {
  const { palette } = useApp();

  return (
    <LinearGradient
      colors={[...palette.glossyGradient]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        { borderRadius: radius },
        Shadows.glossy,
        style,
      ]}
    >
      {/* Top iOS-style specular glass highlight */}
      <View pointerEvents="none" style={styles.topSheen} />
      <View pointerEvents="none" style={styles.innerBorder} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  topSheen: {
    position: 'absolute',
    top: -36,
    left: -16,
    right: -16,
    height: 78,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  innerBorder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
});
