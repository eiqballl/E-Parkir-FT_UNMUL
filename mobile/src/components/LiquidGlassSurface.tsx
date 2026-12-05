import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useApp } from '../context/AppContext';

interface LiquidGlassSurfaceProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  isInteractive?: boolean;
  tintColor?: string;
  tint?: 'neutral' | 'orange';
  intensity?: 'subtle' | 'regular' | 'strong';
  borderRadius?: number;
  showSpecularRim?: boolean;
  elevated?: boolean;
  variant?: 'bar' | 'card';
}

export function LiquidGlassSurface({
  children,
  style,
  isInteractive = false,
  tintColor,
  tint = 'neutral',
  intensity,
  borderRadius,
  showSpecularRim = false,
  elevated = false,
  variant = 'bar',
}: LiquidGlassSurfaceProps) {
  const { isDark, palette } = useApp();
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then((enabled) => {
        if (mounted) setReduceTransparency(Boolean(enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const isDarkCard = isDark && variant === 'card';
  const resolvedBgColor = reduceTransparency
    ? palette.surface
    : tint === 'orange'
      ? palette.filterActiveGlass.gradient[0]
      : intensity
        ? palette.glassFill[intensity]
        : isDarkCard
          ? palette.cardSurfaceTop
          : variant === 'card'
            ? palette.glassSurface
            : isDark
              ? palette.navGlassBg
              : palette.tabGlassBg;
  const borderColor =
    tint === 'orange'
      ? palette.filterActiveGlass.border
      : isDarkCard
        ? palette.cardBorder
        : variant === 'card'
          ? palette.glassBorder
          : isDark
            ? palette.navGlassBorder
            : palette.tabGlassBorder;

  const specularNode = showSpecularRim ? (
    <View
      pointerEvents="none"
      style={[
        styles.specularRim,
        {
          backgroundColor:
            tint === 'orange'
              ? palette.filterActiveGlass.highlight
              : isDarkCard
                ? palette.cardSpecularRim
                : isDark
                  ? palette.navSpecularRim
                  : 'rgba(255, 255, 255, 0.92)',
        },
      ]}
    />
  ) : null;

  const webBlurValue =
    isDark && variant === 'bar'
      ? 'blur(28px) saturate(130%)'
      : 'blur(24px) saturate(185%)';

  const webBlur: ViewStyle | null =
    Platform.OS === 'web' && !reduceTransparency && !isDarkCard
      ? ({
          backdropFilter: webBlurValue,
          WebkitBackdropFilter: webBlurValue,
        } as ViewStyle)
      : null;

  const elevationStyle: ViewStyle | null = elevated
    ? {
        shadowColor: '#0F172A',
        shadowOpacity: isDark ? 0.36 : 0.11,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
      }
    : null;

  if (
    Platform.OS === 'ios' &&
    isLiquidGlassAvailable() &&
    !reduceTransparency &&
    !isDarkCard
  ) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme={isDark ? 'dark' : 'light'}
        isInteractive={isInteractive}
        tintColor={
          tintColor ?? (tint === 'orange' ? palette.primary : undefined)
        }
        style={[
          borderRadius !== undefined ? { borderRadius } : null,
          elevationStyle,
          style,
        ]}
      >
        {specularNode}
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        {
          backgroundColor: resolvedBgColor,
          borderColor,
        },
        borderRadius !== undefined
          ? {
              borderRadius,
              borderWidth: 1,
              overflow: 'hidden',
            }
          : null,
        elevationStyle,
        webBlur,
        style,
      ]}
    >
      {isDarkCard && !reduceTransparency ? (
        <LinearGradient
          pointerEvents="none"
          colors={[palette.cardSurfaceTop, palette.cardSurfaceBottom]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            StyleSheet.absoluteFill,
            borderRadius !== undefined ? { borderRadius } : null,
          ]}
        />
      ) : !reduceTransparency && !isDarkCard ? (
        <LinearGradient
          pointerEvents="none"
          colors={[...palette.glassHighlight]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.65 }}
          style={[
            StyleSheet.absoluteFill,
            borderRadius !== undefined ? { borderRadius } : null,
          ]}
        />
      ) : null}
      {specularNode}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  specularRim: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    opacity: 0.85,
    zIndex: 1,
  },
});
