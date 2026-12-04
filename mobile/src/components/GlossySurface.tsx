import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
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
        Platform.OS === 'web'
          ? ({
              backdropFilter: 'blur(20px) saturate(175%)',
              WebkitBackdropFilter: 'blur(20px) saturate(175%)',
            } as ViewStyle)
          : null,
        Shadows.glossy,
        style,
      ]}
    >
      {/* Smooth Liquid Glass top refraction sheen (no hard oval cutoff) */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(255, 255, 255, 0.18)',
          'rgba(255, 255, 255, 0.04)',
          'rgba(255, 255, 255, 0)',
        ]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.65 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      <View pointerEvents="none" style={styles.specularRim} />
      <View
        pointerEvents="none"
        style={[styles.innerBorder, { borderRadius: radius }]}
      />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  specularRim: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.52)',
  },
  innerBorder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
});
