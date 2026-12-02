import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleProp, View, ViewStyle } from 'react-native';
import { useApp } from '../context/AppContext';

interface LiquidGlassSurfaceProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  isInteractive?: boolean;
  tintColor?: string;
}

export function LiquidGlassSurface({
  children,
  style,
  isInteractive = false,
  tintColor,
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

  if (Platform.OS === 'ios' && isLiquidGlassAvailable() && !reduceTransparency) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme={isDark ? 'dark' : 'light'}
        isInteractive={isInteractive}
        tintColor={tintColor}
        style={style}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        {
          backgroundColor: reduceTransparency ? palette.surface : palette.tabGlassBg,
          borderColor: palette.tabGlassBorder,
        },
        Platform.OS === 'web' && !reduceTransparency
          ? ({
              backdropFilter: 'blur(18px) saturate(160%)',
              WebkitBackdropFilter: 'blur(18px) saturate(160%)',
            } as ViewStyle)
          : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}
